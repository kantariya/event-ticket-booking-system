export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  requiresAuth?: boolean;
}

interface ApiClientConfig {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

let clientConfig: ApiClientConfig = {
  getToken: () => null,
  onUnauthorized: () => {},
};

export function configureApiClient(config: ApiClientConfig): void {
  clientConfig = config;
}

function defaultStatusMessage(status: number): string {
  switch (status) {
    case 400:
      return "Invalid request. Please check your input.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This action conflicts with the current state.";
    default:
      return status >= 500
        ? "Something went wrong on the server. Please try again."
        : "Request failed.";
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const data = (await response.json()) as { message?: unknown };
      if (typeof data?.message === "string" && data.message.trim().length > 0) {
        return data.message;
      }
    }
  } catch {
    // Ignore parse errors and fall back to status-based message
  }
  return defaultStatusMessage(response.status);
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    signal,
    requiresAuth = true,
  } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = clientConfig.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      0,
      "Unable to reach the server. Please check your connection."
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    if (response.status === 401 && requiresAuth) {
      clientConfig.onUnauthorized();
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
