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

export function configureApiClient(_config: {
  getToken: () => string | null;
  onUnauthorized: () => void;
}): void {}

export async function apiRequest<T>(
  _path: string,
  _options?: ApiRequestOptions
): Promise<T> {
  throw new Error("Not implemented");
}
