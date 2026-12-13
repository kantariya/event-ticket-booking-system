import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import type { EventDto } from "../../types/api";
import { CreateEventPage } from "./CreateEventPage";
import { EditEventPage } from "./EditEventPage";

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

const existingEvent: EventDto = {
  id: "evt-1",
  eventCode: "CONF-2026",
  name: "Cloud Native Day",
  venue: "Expo Center",
  category: "conference",
  dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 99.5,
  seatsAvailable: 150,
  createdAt: "2026-12-01T00:00:00.000Z",
};

function renderAdminFormRoutes(initialPath: string) {
  seedAdminSession();
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/admin/events" element={<div>Admin Events List</div>} />
            <Route path="/admin/events/new" element={<CreateEventPage />} />
            <Route path="/admin/events/:id/edit" element={<EditEventPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("CreateEventPage and EditEventPage", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("validates event creation fields inline without calling API", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderAdminFormRoutes("/admin/events/new");

    await user.click(screen.getByRole("button", { name: /create event/i }));
    expect(screen.getByText(/event code is required/i)).toBeInTheDocument();
    expect(screen.getByText(/event name is required/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/event code/i), "EVT-1");
    await user.type(screen.getByLabelText(/event name/i), "Test Show");
    await user.type(screen.getByLabelText(/venue/i), "Arena");
    await user.type(screen.getByLabelText(/ticket price/i), "10.999");
    await user.type(screen.getByLabelText(/available seats/i), "-5");
    await user.click(screen.getByRole("button", { name: /create event/i }));

    expect(
      screen.getByText(/at most 2 decimal places/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/non-negative whole number/i)
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("creates event, handles 409 duplicate eventCode, and navigates back on 201", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Event code already exists" }), {
          status: 409,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(existingEvent), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      );
    vi.stubGlobal("fetch", fetchMock);

    renderAdminFormRoutes("/admin/events/new");

    await user.type(screen.getByLabelText(/event code/i), "CONF-2026");
    await user.type(screen.getByLabelText(/event name/i), "Cloud Native Day");
    await user.type(screen.getByLabelText(/venue/i), "Expo Center");
    await user.selectOptions(screen.getByLabelText(/category/i), "conference");
    fireEvent.change(screen.getByLabelText(/date & time/i), {
      target: { value: "2027-01-15T18:30" },
    });
    await user.type(screen.getByLabelText(/ticket price/i), "99.5");
    await user.type(screen.getByLabelText(/available seats/i), "150");

    await user.click(screen.getByRole("button", { name: /create event/i }));
    await waitFor(() => {
      expect(screen.getByText("Event code already exists")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /create event/i }));
    await waitFor(() => {
      expect(screen.getByText("Admin Events List")).toBeInTheDocument();
    });
  });

  it("loads existing event on direct edit navigation, prefills fields, and updates via PUT", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === "/api/events" && (!init?.method || init.method === "GET")) {
        return new Response(JSON.stringify([existingEvent]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === "/api/events/evt-1" && init?.method === "PUT") {
        return new Response(
          JSON.stringify({ ...existingEvent, name: "Cloud Native Day v2" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    renderAdminFormRoutes("/admin/events/evt-1/edit");

    await waitFor(() => {
      expect(screen.getByLabelText(/event name/i)).toHaveValue("Cloud Native Day");
    });
    expect(screen.getByLabelText(/event code/i)).toHaveValue("CONF-2026");

    const nameInput = screen.getByLabelText(/event name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Cloud Native Day v2");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(screen.getByText("Admin Events List")).toBeInTheDocument();
    });

    const putCall = fetchMock.mock.calls.find(
      ([u, init]) => String(u) === "/api/events/evt-1" && init?.method === "PUT"
    );
    expect(putCall).toBeDefined();
    const sent = JSON.parse(String(putCall![1]!.body));
    expect(sent.name).toBe("Cloud Native Day v2");
  });

  it("shows missing event state when event ID is not found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify([existingEvent]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderAdminFormRoutes("/admin/events/nonexistent-id/edit");

    await waitFor(() => {
      expect(screen.getByText(/event not found/i)).toBeInTheDocument();
    });
  });
});
