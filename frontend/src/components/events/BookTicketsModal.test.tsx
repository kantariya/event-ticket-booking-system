import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import { EventsPage } from "../../pages/EventsPage";
import type { EventDto } from "../../types/api";

function seedUserSession() {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(
    JSON.stringify({
      sub: "u-1",
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  sessionStorage.setItem(
    "eventhub_session",
    JSON.stringify({
      token: `${header}.${body}.sig`,
      user: {
        id: "u-1",
        name: "Sam User",
        email: "sam@example.com",
        role: "USER",
        createdAt: "2026-12-01T00:00:00.000Z",
      },
    })
  );
}

function futureIso(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

const sampleEvent: EventDto = {
  id: "evt-1",
  eventCode: "CON-01",
  name: "Midnight Indie Live",
  venue: "Blue Note Hall",
  category: "concert",
  dateTime: futureIso(5),
  ticketPrice: 49.99,
  seatsAvailable: 3,
  createdAt: "2026-12-01T00:00:00.000Z",
};

function renderEventsWithBooking() {
  seedUserSession();
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("Ticket booking dialog", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("opens dialog, enforces min/max quantity bounds, updates total, books tickets, and refreshes availability", async () => {
    const user = userEvent.setup();
    let resolveBook: ((res: Response) => void) | null = null;

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/events" && (!init?.method || init.method === "GET")) {
        const callsToEvents = fetchMock.mock.calls.filter(
          ([u]) => String(u) === "/api/events"
        ).length;
        const seats = callsToEvents > 1 ? 1 : 3;
        return new Response(
          JSON.stringify([{ ...sampleEvent, seatsAvailable: seats }]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (url === "/api/events/evt-1/book") {
        return new Promise<Response>((resolve) => {
          resolveBook = resolve;
        });
      }

      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    renderEventsWithBooking();

    await waitFor(() => {
      expect(screen.getByText("Midnight Indie Live")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /book tickets/i }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/3 seats available/i)).toBeInTheDocument();

    const decreaseBtn = screen.getByRole("button", {
      name: /decrease ticket quantity/i,
    });
    const increaseBtn = screen.getByRole("button", {
      name: /increase ticket quantity/i,
    });
    expect(decreaseBtn).toBeDisabled();

    await user.click(increaseBtn);
    expect(screen.getByLabelText(/^ticket quantity$/i)).toHaveValue(2);
    expect(screen.getByTestId("booking-total")).toHaveTextContent("$99.98");

    await user.click(increaseBtn);
    expect(screen.getByLabelText(/^ticket quantity$/i)).toHaveValue(3);
    expect(increaseBtn).toBeDisabled();

    await user.click(decreaseBtn);
    expect(screen.getByLabelText(/^ticket quantity$/i)).toHaveValue(2);

    const confirmBtn = screen.getByRole("button", { name: /confirm booking/i });
    await user.click(confirmBtn);
    expect(confirmBtn).toBeDisabled();

    resolveBook!(
      new Response(
        JSON.stringify({
          id: "bkg-1",
          userId: "u-1",
          eventId: "evt-1",
          tickets: 2,
          totalPrice: 99.98,
          status: "CONFIRMED",
          bookedAt: new Date().toISOString(),
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(screen.getByText(/booking confirmed/i)).toBeInTheDocument();
    });
    expect(screen.getByRole("link", { name: /view my bookings/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/1 seat available/i)).toBeInTheDocument();
    });
  });

  it("displays backend insufficient availability error without showing confirmation", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "/api/events") {
          return new Response(JSON.stringify([sampleEvent]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify({ message: "Insufficient seats available" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    renderEventsWithBooking();
    await waitFor(() => {
      expect(screen.getByText("Midnight Indie Live")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /book tickets/i }));
    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText("Insufficient seats available")).toBeInTheDocument();
    });
    expect(screen.queryByText(/booking confirmed/i)).not.toBeInTheDocument();
  });
});
