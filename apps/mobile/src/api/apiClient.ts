// apps/mobile/src/api/apiClient.ts
import { API_BASE_URL } from "../config/environment";

const DEFAULT_TIMEOUT_MS = 10000;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiRequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  timeoutMs?: number;
}

// `path` must start with "/api/..." (the base URL has no "/api").
// Login uses a cookie, so cookies are always sent and stored.
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  const controller = new AbortController();
  let didTimeOut = false;
  const timer = setTimeout(() => {
    didTimeOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "include",
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | (T & { message?: string })
      | null;

    if (!response.ok) {
      throw new ApiError(
        data?.message ?? `Request failed (${response.status})`,
        response.status,
      );
    }

    return data as T;
  } catch (error) {
    if (didTimeOut) {
      throw new Error(
        `No answer from the server after ${timeoutMs / 1000} seconds`,
      );
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}