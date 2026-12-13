import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import type { BookingWithEventDto } from "../types/api";
import { MyBookingsPage } from "./MyBookingsPage";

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

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const pastIso = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const sampleBookings: BookingWithEventDto[] = [
  {
    id: "bkg-upcoming",
    userId: "u-1",
    eventId: "evt-1",
    tickets: 2,
    totalPrice: 80, // Historical price ($40/ticket * 2), event ticketPrice is now $65
    status: "CONFIRMED",
    bookedAt: "2026-12-10T10:00:00.000Z",
    event: {
      id: "evt-1",
      eventCode: "CON-01",
      name: "Upcoming Jazz Night",
      venue: "Blue Note",
      category: "concert",
      dateTime: futureIso(5),
      ticketPrice: 65,
      seatsAvailable: 40,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  },
  {
    id: "bkg-past",
    userId: "u-1",
    eventId: "evt-2",
    tickets: 1,
    totalPrice: 50,
    status: "CONFIRMED",
    bookedAt: "2026-12-02T10:00:00.000Z",
    event: {
      id: "evt-2",
      eventCode: "PAST-01",
      name: "Past Tech Meetup",
      venue: "Hall B",
      category: "conference",
      dateTime: pastIso(3),
      ticketPrice: 50,
      seatsAvailable: 10,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  },
  {
    id: "bkg-cancelled",
    userId: "u-1",
    eventId: "evt-3",
    tickets: 3,
    totalPrice: 150,
    status: "CANCELLED",
    bookedAt: "2026-12-05T10:00:00.000Z",
    event: {
      id: "evt-3",
      eventCode: "SPO-01",
      name: "Cancelled Derby",
      venue: "Stadium",
      category: "sports",
      dateTime: futureIso(10),
      ticketPrice: 50,
      seatsAvailable: 100,
      createdAt: "2026-12-01T00:00:00.000Z",
    },
  },
];

function renderMyBookings() {
  seedUserSession();
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("MyBookingsPage and booking cancellation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("renders summary metrics, historical total prices, filter tabs, and cancellation eligibility", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(sampleBookings), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderMyBookings();

    await waitFor(() => {
      expect(screen.getByText("Upcoming Jazz Night")).toBeInTheDocument();
    });

    expect(screen.getByTestId("metric-total-bookings")).toHaveTextContent("3");
    expect(screen.getByTestId("metric-confirmed-bookings")).toHaveTextContent("2");
    expect(screen.getByTestId("metric-cancelled-bookings")).toHaveTextContent("1");
    expect(screen.getByTestId("metric-upcoming-bookings")).toHaveTextContent("1");

    // Historical price $80.00 preserved (not recalculated as 2 * $65 = $130.00)
    expect(screen.getByText("$80.00")).toBeInTheDocument();
    expect(screen.queryByText("$130.00")).not.toBeInTheDocument();

    // Only the upcoming confirmed booking has a Cancel Booking button
    const cancelButtons = screen.getAllByRole("button", { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(screen.getByRole("tab", { name: /cancelled/i }));
    expect(screen.getByText("Cancelled Derby")).toBeInTheDocument();
    expect(screen.queryByText("Upcoming Jazz Night")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /confirmed/i }));
    expect(screen.getByText("Upcoming Jazz Night")).toBeInTheDocument();
    expect(screen.queryByText("Cancelled Derby")).not.toBeInTheDocument();
  });

  it("confirms and executes booking cancellation and refreshes history", async () => {
    const user = userEvent.setup();
    let cancelled = false;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "/api/bookings/me") {
        const list = cancelled
          ? [{ ...sampleBookings[0]!, status: "CANCELLED" }, sampleBookings[1]!, sampleBookings[2]!]
          : sampleBookings;
        return new Response(JSON.stringify(list), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url === "/api/bookings/bkg-upcoming/cancel") {
        cancelled = true;
        return new Response(
          JSON.stringify({ ...sampleBookings[0]!, status: "CANCELLED" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    renderMyBookings();

    await waitFor(() => {
      expect(screen.getByText("Upcoming Jazz Night")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /cancel booking/i }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/returns.*tickets.*availability/i)).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole("button", { name: /confirm cancellation/i })
    );

    await waitFor(() => {
      expect(screen.getByTestId("metric-cancelled-bookings")).toHaveTextContent("2");
    });
    expect(screen.getByText("Upcoming Jazz Night")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it("displays backend error when cancellation fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "/api/bookings/me") {
          return new Response(JSON.stringify([sampleBookings[0]!]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify({ message: "Cannot cancel booking at or after event start time" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      })
    );

    renderMyBookings();
    await waitFor(() => {
      expect(screen.getByText("Upcoming Jazz Night")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /cancel booking/i }));
    const dialog = screen.getByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: /confirm cancellation/i })
    );

    await waitFor(() => {
      expect(
        within(dialog).getByText("Cannot cancel booking at or after event start time")
      ).toBeInTheDocument();
    });
  });

  it("renders empty state when user has no bookings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderMyBookings();
    await waitFor(() => {
      expect(screen.getByText(/no bookings yet/i)).toBeInTheDocument();
    });
  });
});
