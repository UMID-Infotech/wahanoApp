// apps/mobile/src/api/authApi.ts
import { SESSION_CHECK_TIMEOUT_MS } from "../constants/authConstants";
import type { SessionUser } from "../types/Driver";
import { apiRequest } from "./apiClient";

interface CurrentUserResponse {
  success: boolean;
  user: SessionUser;
}

// GET /api/auth/me - works only when a valid session cookie exists.
export async function fetchCurrentUser(): Promise<SessionUser> {
  const data = await apiRequest<CurrentUserResponse>("/api/auth/me", {
    timeoutMs: SESSION_CHECK_TIMEOUT_MS,
  });
  return data.user;
}