import type { AuthUser } from "@/shared/types/auth";

import { apiRequest } from "@/shared/api/api";

interface AuthResponse {
  success: boolean;
  message?: string;
  user: AuthUser;
}

export const loginRequest = async (
  email: string,
  password: string,
): Promise<AuthUser> => {
  const data = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: { email, password, portal: "admin" },
  });

  return data.user;
};

export const loginWithMobileRequest = async (
  phone: string,
  password: string,
  role?: string,
): Promise<AuthUser> => {
  const data = await apiRequest<AuthResponse>("/api/auth/login-mobile", {
    method: "POST",
    body: { phone, password, role },
  });

  return data.user;
};

export const getCurrentUser = async (): Promise<AuthUser> => {
  const data = await apiRequest<AuthResponse>("/api/auth/me");

  return data.user;
};

export const logoutRequest = async (): Promise<void> => {
  await apiRequest<{ success: boolean }>("/api/auth/logout", {
    method: "POST",
  });
};
