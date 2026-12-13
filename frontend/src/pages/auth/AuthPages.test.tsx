import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import { LoginPage } from "./LoginPage";
import { RegisterPage } from "./RegisterPage";

function makeJwt(role: "USER" | "ADMIN"): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(
    JSON.stringify({
      sub: "user-1",
      role,
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  return `${header}.${body}.sig`;
}

function renderAuthRoutes(initialEntries: Array<string | { pathname: string; state?: unknown }> = ["/login"]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<div>Events Dashboard</div>} />
            <Route path="/my-bookings" element={<div>My Bookings Page</div>} />
            <Route path="/admin" element={<div>Admin Dashboard</div>} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("Login and Registration pages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("validates login fields inline without calling API and does not display demo credentials", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderAuthRoutes(["/login"]);

    expect(screen.queryByText(/Admin@123/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/User@123/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("toggles password visibility on login form", async () => {
    const user = userEvent.setup();
    renderAuthRoutes(["/login"]);

    const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    await user.click(screen.getByRole("button", { name: /show password/i }));
    expect(passwordInput.type).toBe("text");
  });

  it("logs in as USER, prevents duplicate submission, and redirects to intended destination", async () => {
    const user = userEvent.setup();
    let resolveFetch: ((value: Response) => void) | null = null;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    renderAuthRoutes([
      { pathname: "/login", state: { from: { pathname: "/my-bookings" } } },
    ]);

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Password@123");

    const submitButton = screen.getByRole("button", { name: /sign in/i });
    await user.click(submitButton);
    expect(submitButton).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch!(
      new Response(
        JSON.stringify({
          token: makeJwt("USER"),
          user: {
            id: "u-1",
            name: "Regular User",
            email: "user@example.com",
            role: "USER",
            createdAt: "2026-12-01T00:00:00.000Z",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    await waitFor(() => {
      expect(screen.getByText("My Bookings Page")).toBeInTheDocument();
    });
  });

  it("redirects ADMIN user to /admin after login when no intended destination exists", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            token: makeJwt("ADMIN"),
            user: {
              id: "a-1",
              name: "Admin User",
              email: "admin@example.com",
              role: "ADMIN",
              createdAt: "2026-12-01T00:00:00.000Z",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    renderAuthRoutes(["/login"]);

    await user.type(screen.getByLabelText(/email/i), "admin@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Admin@123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText("Admin Dashboard")).toBeInTheDocument();
    });
  });

  it("displays backend invalid credential errors on login", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Invalid email or password" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    renderAuthRoutes(["/login"]);

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "WrongPass!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
  });

  it("validates registration fields including password confirmation mismatch", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderAuthRoutes(["/register"]);

    await user.type(screen.getByLabelText(/full name/i), "Alice");
    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Password@123");
    await user.type(screen.getByLabelText(/confirm password/i), "Mismatch@123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("submits registration without role, handles duplicate email error, and redirects to login on success", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Email is already registered" }), {
          status: 409,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: "u-2",
              name: "Alice Smith",
              email: "alice@example.com",
              role: "USER",
              createdAt: "2026-12-01T00:00:00.000Z",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    renderAuthRoutes(["/register"]);

    await user.type(screen.getByLabelText(/full name/i), "Alice Smith");
    await user.type(screen.getByLabelText(/email/i), "alice@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Password@123");
    await user.type(screen.getByLabelText(/confirm password/i), "Password@123");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText("Email is already registered")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
    });

    expect(screen.getByText(/account created/i)).toBeInTheDocument();
    const requestInit = fetchMock.mock.calls[1]![1] as RequestInit;
    const sentBody = JSON.parse(String(requestInit.body));
    expect(sentBody).toEqual({
      name: "Alice Smith",
      email: "alice@example.com",
      password: "Password@123",
    });
    expect(sentBody.role).toBeUndefined();
  });
});
