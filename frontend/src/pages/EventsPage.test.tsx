import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import type { EventDto } from "../types/api";
import { EventsPage } from "./EventsPage";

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

const sampleEvents: EventDto[] = [
  {
    id: "evt-1",
    eventCode: "CON-01",
    name: "Symphony Under the Stars",
    venue: "Grand Amphitheatre",
    category: "concert",
    dateTime: futureIso(5),
    ticketPrice: 49.99,
    seatsAvailable: 120,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "evt-2",
    eventCode: "CONF-01",
    name: "Architecture Summit",
    venue: "Tech Center",
    category: "conference",
    dateTime: futureIso(8),
    ticketPrice: 125,
    seatsAvailable: 5,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "evt-3",
    eventCode: "SPORT-01",
    name: "Sold Out Finals",
    venue: "National Arena",
    category: "sports",
    dateTime: futureIso(10),
    ticketPrice: 75,
    seatsAvailable: 0,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

function renderEventsPage() {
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

describe("EventsPage discovery and search", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("shows loading skeletons and renders upcoming events with availability states", async () => {
    let resolveFetch: ((res: Response) => void) | null = null;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    renderEventsPage();
    expect(screen.getByTestId("events-loading")).toBeInTheDocument();

    resolveFetch!(
      new Response(JSON.stringify(sampleEvents), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    await waitFor(() => {
      expect(screen.getByText("Symphony Under the Stars")).toBeInTheDocument();
    });

    expect(screen.getByText("$49.99")).toBeInTheDocument();
    expect(screen.getByText("$125.00")).toBeInTheDocument();
    expect(screen.getByText("Selling fast")).toBeInTheDocument();
    expect(screen.getAllByText("Sold out").length).toBeGreaterThanOrEqual(1);

    const bookButtons = screen.getAllByRole("button", { name: /book tickets|sold out/i });
    expect(bookButtons).toHaveLength(3);
    expect(bookButtons[0]).not.toBeDisabled();
    expect(bookButtons[1]).not.toBeDisabled();
    expect(bookButtons[2]).toBeDisabled();
  });

  it("renders empty state when no events exist", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderEventsPage();

    await waitFor(() => {
      expect(screen.getByText(/no upcoming events/i)).toBeInTheDocument();
    });
  });

  it("renders error state with working retry on API failure", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Database temporarily unavailable" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([sampleEvents[0]]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    vi.stubGlobal("fetch", fetchMock);

    renderEventsPage();

    await waitFor(() => {
      expect(
        screen.getByText("Database temporarily unavailable")
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /retry/i }));

    await waitFor(() => {
      expect(screen.getByText("Symphony Under the Stars")).toBeInTheDocument();
    });
  });

  it("filters by category and combined search filters, validates ranges, and clears filters", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/events/search")) {
        return new Response(JSON.stringify([sampleEvents[0]]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify(sampleEvents), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    renderEventsPage();
    await waitFor(() => {
      expect(screen.getByText("Symphony Under the Stars")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /^concerts$/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/events/search?category=concert",
        expect.any(Object)
      );
    });

    await user.click(screen.getByRole("button", { name: /^filters/i }));
    await user.type(screen.getByLabelText(/venue/i), "Grand");
    await user.type(screen.getByLabelText(/min price/i), "100");
    await user.type(screen.getByLabelText(/max price/i), "50");
    await user.click(screen.getByRole("button", { name: /apply filters/i }));

    expect(
      screen.getByText(/minimum price cannot exceed maximum price/i)
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/min price/i));
    await user.type(screen.getByLabelText(/min price/i), "20");
    await user.click(screen.getByRole("button", { name: /apply filters/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/events/search?venue=Grand&category=concert&minPrice=20&maxPrice=50",
        expect.any(Object)
      );
    });

    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith("/api/events", expect.any(Object));
    });
  });
});
