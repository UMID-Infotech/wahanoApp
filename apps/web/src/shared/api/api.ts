//
// Small fetch wrapper used by every service. Sends the httpOnly auth cookie
// (credentials: "include") and turns API errors into a normal Error with the
// server's message.

// All browser requests stay on the current origin. Vite proxies /api locally.
// Only server-side rendering needs an absolute URL for Node's fetch.
const resolveBaseUrl = (): string => {
  if (!import.meta.env.SSR) return "";
  const port = import.meta.env.DEV ? "5000" : process.env["PORT"] || "5000";
  return `http://127.0.0.1:${port}`;
};

export const API_BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body }: ApiOptions = {},
): Promise<T> {
  const init: RequestInit = {
    method,
    credentials: "include",
  };

  if (body instanceof FormData) {
    // File upload: let the browser set the multipart Content-Type (with boundary)
    init.body = body;
  } else if (body !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiError("Unable to reach the server. Please try again.", 0);
  }

  const data = (await response.json().catch(() => null)) as
    | (T & { message?: string })
    | null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed (${response.status}). Please try again.`,
      response.status,
    );
  }

  return data as T;
}
