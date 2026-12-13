import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest, configureApiClient } from "./apiClient";
import { loginUser } from "./authService";
import { deleteEvent, searchEvents } from "./eventService";
import { formatPrice } from "../utils/format";

describe("API client and services", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("attaches Authorization header and JSON content-type using relative /api URLs", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ id: "evt-1" }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    configureApiClient({
      getToken: () => "jwt-token-123",
      onUnauthorized: vi.fn(),
    });

    const data = await apiRequest<Array<{ id: string }>>("/events");
    expect(data).toEqual([{ id: "evt-1" }]);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-token-123",
        }),
      })
    );
  });

  it("handles HTTP 204 responses without attempting to parse JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    configureApiClient({
      getToken: () => "admin-token",
      onUnauthorized: vi.fn(),
    });

    await expect(deleteEvent("evt-123")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events/evt-123",
      expect.objectContaining({ method: "DELETE" })
    );
  });

  it("extracts backend error messages on 403, 404, 409, and 500 responses", async () => {
    for (const status of [403, 404, 409, 500]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ message: `Backend error ${status}` }), {
            status,
            headers: { "Content-Type": "application/json" },
          })
        )
      );

      await expect(apiRequest("/events")).rejects.toMatchObject({
        name: "ApiError",
        status,
        message: `Backend error ${status}`,
      });
    }
  });

  it("triggers onUnauthorized for 401 on protected calls but not on login", async () => {
    const onUnauthorized = vi.fn();
    configureApiClient({
      getToken: () => "expired-token",
      onUnauthorized,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Invalid or expired token" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(apiRequest("/events")).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    onUnauthorized.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Invalid email or password" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    await expect(
      loginUser({ email: "user@example.com", password: "wrong" })
    ).rejects.toMatchObject({
      status: 401,
      message: "Invalid email or password",
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it("handles network errors gracefully", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    configureApiClient({ getToken: () => null, onUnauthorized: vi.fn() });

    await expect(apiRequest("/events")).rejects.toMatchObject({
      status: 0,
      message: expect.stringMatching(/unable to reach|connection|network/i),
    });
  });

  it("builds search query omitting empty parameters and forwards AbortSignal", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    configureApiClient({ getToken: () => "token", onUnauthorized: vi.fn() });

    const controller = new AbortController();
    await searchEvents(
      {
        name: "rock",
        venue: "",
        category: "concert",
        minPrice: "25",
        maxPrice: undefined,
      },
      controller.signal
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/events/search?name=rock&category=concert&minPrice=25",
      expect.objectContaining({ signal: controller.signal })
    );
  });

  it("formats major currency amounts cleanly without double conversion", () => {
    expect(formatPrice(49.99)).toBe("$49.99");
    expect(formatPrice(0)).toBe("$0.00");
    expect(formatPrice(125)).toBe("$125.00");
  });
});
