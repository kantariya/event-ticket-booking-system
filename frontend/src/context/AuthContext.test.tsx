import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminRoute } from "../components/layout/AdminRoute";
import { ProtectedRoute } from "../components/layout/ProtectedRoute";
import { AuthProvider } from "./AuthContext";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../services/apiClient";
import type { SafeUser } from "../types/api";

function makeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

const sampleUser: SafeUser = {
  id: "u-1",
  name: "Alice User",
  email: "alice@example.com",
  role: "USER",
  createdAt: "2026-12-01T00:00:00.000Z",
};

const sampleAdmin: SafeUser = {
  id: "a-1",
  name: "Admin User",
  email: "admin@example.com",
  role: "ADMIN",
  createdAt: "2026-12-01T00:00:00.000Z",
};

function LoginProbe() {
  const location = useLocation();
  const state = location.state as { from?: { pathname: string } } | null;
  return <div>Login Page (from: {state?.from?.pathname ?? "none"})</div>;
}

function SessionConsumer() {
  const { user, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-state">
        {isAuthenticated ? `authed:${user?.email}` : "guest"}
      </span>
      <button
        type="button"
        onClick={() => login({ email: "alice@example.com", password: "Password@123" })}
      >
        DoLogin
      </button>
      <button type="button" onClick={logout}>
        DoLogout
      </button>
    </div>
  );
}

describe("AuthContext and route guards", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("restores valid non-expired session from sessionStorage", () => {
    const validToken = makeJwt({
      sub: sampleUser.id,
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    sessionStorage.setItem(
      "eventhub_session",
      JSON.stringify({ token: validToken, user: sampleUser })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <SessionConsumer />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId("auth-state")).toHaveTextContent(
      "authed:alice@example.com"
    );
  });

  it("discards expired JWT session from sessionStorage on mount", () => {
    const expiredToken = makeJwt({
      sub: sampleUser.id,
      role: "USER",
      exp: Math.floor(Date.now() / 1000) - 60,
    });
    sessionStorage.setItem(
      "eventhub_session",
      JSON.stringify({ token: expiredToken, user: sampleUser })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <SessionConsumer />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId("auth-state")).toHaveTextContent("guest");
    expect(sessionStorage.getItem("eventhub_session")).toBeNull();
  });

  it("logs in, persists session, and logs out cleanly", async () => {
    const user = userEvent.setup();
    const validToken = makeJwt({
      sub: sampleUser.id,
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ token: validToken, user: sampleUser }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <SessionConsumer />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId("auth-state")).toHaveTextContent("guest");
    await user.click(screen.getByRole("button", { name: "DoLogin" }));

    await waitFor(() => {
      expect(screen.getByTestId("auth-state")).toHaveTextContent(
        "authed:alice@example.com"
      );
    });
    expect(sessionStorage.getItem("eventhub_session")).toContain(validToken);

    await user.click(screen.getByRole("button", { name: "DoLogout" }));
    expect(screen.getByTestId("auth-state")).toHaveTextContent("guest");
    expect(sessionStorage.getItem("eventhub_session")).toBeNull();
  });

  it("redirects unauthenticated users from ProtectedRoute preserving intended path", () => {
    render(
      <MemoryRouter initialEntries={["/my-bookings"]}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginProbe />} />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <div>My Bookings</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByText("Login Page (from: /my-bookings)")
    ).toBeInTheDocument();
  });

  it("prevents regular USER from accessing AdminRoute and allows ADMIN", () => {
    const userToken = makeJwt({
      sub: sampleUser.id,
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    sessionStorage.setItem(
      "eventhub_session",
      JSON.stringify({ token: userToken, user: sampleUser })
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthProvider>
          <Routes>
            <Route path="/events" element={<div>Events Page</div>} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Area</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Events Page")).toBeInTheDocument();
    expect(screen.queryByText("Admin Area")).not.toBeInTheDocument();
    unmount();

    const adminToken = makeJwt({
      sub: sampleAdmin.id,
      role: "ADMIN",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    sessionStorage.setItem(
      "eventhub_session",
      JSON.stringify({ token: adminToken, user: sampleAdmin })
    );

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AuthProvider>
          <Routes>
            <Route path="/events" element={<div>Events Page</div>} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Area</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Admin Area")).toBeInTheDocument();
  });

  it("clears authentication automatically when an authenticated API request returns 401", async () => {
    const validToken = makeJwt({
      sub: sampleUser.id,
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    sessionStorage.setItem(
      "eventhub_session",
      JSON.stringify({ token: validToken, user: sampleUser })
    );

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Token expired" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <SessionConsumer />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId("auth-state")).toHaveTextContent(
      "authed:alice@example.com"
    );

    await act(async () => {
      await expect(apiRequest("/events")).rejects.toThrow();
    });

    await waitFor(() => {
      expect(screen.getByTestId("auth-state")).toHaveTextContent("guest");
    });
    expect(sessionStorage.getItem("eventhub_session")).toBeNull();
  });
});
