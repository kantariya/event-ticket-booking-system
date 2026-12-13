import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import type { EventDto } from "../../types/api";
import { AdminDashboardPage } from "./AdminDashboardPage";
import { AdminEventsPage } from "./AdminEventsPage";

function seedAdminSession() {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(
    JSON.stringify({
      sub: "a-1",
      role: "ADMIN",
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  sessionStorage.setItem(
    "eventhub_session",
    JSON.stringify({
      token: `${header}.${body}.sig`,
      user: {
        id: "a-1",
        name: "Alex Admin",
        email: "admin@example.com",
        role: "ADMIN",
        createdAt: "2026-12-01T00:00:00.000Z",
      },
    })
  );
}

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const adminEvents: EventDto[] = [
  {
    id: "evt-1",
    eventCode: "CON-01",
    name: "Rock Night",
    venue: "Grand Hall",
    category: "concert",
    dateTime: futureIso(5),
    ticketPrice: 45,
    seatsAvailable: 10,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "evt-2",
    eventCode: "SPO-01",
    name: "Sold Out Derby",
    venue: "National Arena",
    category: "sports",
    dateTime: futureIso(10),
    ticketPrice: 70,
    seatsAvailable: 0,
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

describe("AdminDashboardPage and AdminEventsPage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("renders real upcoming event metrics on AdminDashboardPage", async () => {
    seedAdminSession();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(adminEvents), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    render(
      <MemoryRouter>
        <ToastProvider>
          <AuthProvider>
            <AdminDashboardPage />
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId("admin-metric-upcoming")).toHaveTextContent("2");
    });
    expect(screen.getByTestId("admin-metric-seats")).toHaveTextContent("10");
    expect(screen.getByTestId("admin-metric-soldout")).toHaveTextContent("1");
    expect(screen.getByTestId("admin-metric-categories")).toHaveTextContent("2");
  });

  it("validates and adds seats atomically through AddSeatsModal", async () => {
    const user = userEvent.setup();
    seedAdminSession();
    let seats = 10;

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "/api/events") {
        return new Response(
          JSON.stringify([{ ...adminEvents[0]!, seatsAvailable: seats }]),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "/api/events/evt-1/add-seats") {
        seats = 35;
        return new Response(
          JSON.stringify({ ...adminEvents[0]!, seatsAvailable: 35 }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <ToastProvider>
          <AuthProvider>
            <AdminEventsPage />
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText("Rock Night").length).toBeGreaterThanOrEqual(1);
    });

    await user.click(screen.getAllByRole("button", { name: /add seats/i })[0]!);
    const dialog = screen.getByRole("dialog");

    const seatsInput = within(dialog).getByLabelText(/additional seats/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, "0");
    await user.click(within(dialog).getByRole("button", { name: /confirm add seats/i }));
    expect(within(dialog).getByText(/positive whole number/i)).toBeInTheDocument();

    await user.clear(seatsInput);
    await user.type(seatsInput, "25");
    expect(within(dialog).getByTestId("projected-seats")).toHaveTextContent("35");

    await user.click(within(dialog).getByRole("button", { name: /confirm add seats/i }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(screen.getAllByText("35").length).toBeGreaterThanOrEqual(1);
  });

  it("handles event deletion (204) and displays 409 conflict when bookings exist", async () => {
    const user = userEvent.setup();
    seedAdminSession();
    let list = [...adminEvents];

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/events") {
        return new Response(JSON.stringify(list), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/events/evt-1" && init?.method === "DELETE") {
        return new Response(
          JSON.stringify({ message: "Cannot delete event with existing bookings" }),
          { status: 409, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "/api/events/evt-2" && init?.method === "DELETE") {
        list = list.filter((e) => e.id !== "evt-2");
        return new Response(null, { status: 204 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <ToastProvider>
          <AuthProvider>
            <AdminEventsPage />
          </AuthProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText("Rock Night").length).toBeGreaterThanOrEqual(1);
    });

    // Attempt delete on evt-1 -> 409 conflict displayed in dialog
    await user.click(screen.getAllByRole("button", { name: /delete rock night/i })[0]!);
    let dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/permanent/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: /delete event/i }));

    await waitFor(() => {
      expect(
        within(dialog).getByText("Cannot delete event with existing bookings")
      ).toBeInTheDocument();
    });

    await user.click(within(dialog).getByRole("button", { name: /^cancel$/i }));

    // Delete evt-2 -> 204 success and removed from list
    await user.click(screen.getAllByRole("button", { name: /delete sold out derby/i })[0]!);
    dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /delete event/i }));

    await waitFor(() => {
      expect(screen.queryByText("Sold Out Derby")).not.toBeInTheDocument();
    });
  });
});
