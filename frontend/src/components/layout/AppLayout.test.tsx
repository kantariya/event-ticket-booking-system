import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import { AppLayout } from "./AppLayout";

function seedSession(role: "USER" | "ADMIN") {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(
    JSON.stringify({
      sub: `${role.toLowerCase()}-1`,
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  sessionStorage.setItem(
    "eventhub_session",
    JSON.stringify({
      token: `${header}.${body}.sig`,
      user: {
        id: `${role.toLowerCase()}-1`,
        name: role === "ADMIN" ? "Alex Admin" : "Sam User",
        email: role === "ADMIN" ? "admin@example.com" : "sam@example.com",
        role,
        createdAt: "2026-12-01T00:00:00.000Z",
      },
    })
  );
}

function renderWithLayout(initialPath = "/events") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/events" element={<div>Events Content</div>} />
              <Route path="/my-bookings" element={<div>Bookings Content</div>} />
              <Route path="/admin" element={<div>Admin Content</div>} />
            </Route>
            <Route path="/login" element={<div>Login Content</div>} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("AppLayout navigation", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("shows user navigation and hides admin link for regular USER", () => {
    seedSession("USER");
    renderWithLayout("/events");

    expect(screen.getByText("EventHub")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /discover events/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
    expect(screen.getByText("Sam User")).toBeInTheDocument();
  });

  it("shows Admin Dashboard link for ADMIN users", () => {
    seedSession("ADMIN");
    renderWithLayout("/events");

    expect(screen.getByRole("link", { name: /admin dashboard/i })).toBeInTheDocument();
  });

  it("opens mobile menu and closes it after navigation, and logs out cleanly", async () => {
    const user = userEvent.setup();
    seedSession("USER");
    renderWithLayout("/events");

    const toggleButton = screen.getByRole("button", { name: /toggle navigation menu/i });
    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    const mobileBookingsLinks = screen.getAllByRole("link", { name: /my bookings/i });
    await user.click(mobileBookingsLinks[mobileBookingsLinks.length - 1]!);

    expect(screen.getByText("Bookings Content")).toBeInTheDocument();
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    const logoutButtons = screen.getAllByRole("button", { name: /log out/i });
    await user.click(logoutButtons[0]!);
    expect(sessionStorage.getItem("eventhub_session")).toBeNull();
  });
});
