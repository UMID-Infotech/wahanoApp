import {
  AuthContext,
  type AuthStatus,
  type AuthContextValue,
} from "./AuthContext";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  getCurrentUser,
  loginRequest,
  loginWithMobileRequest,
  logoutRequest,
} from "@/shared/api/authService";
import type { AuthUser } from "@/shared/types/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  // Restore the session from the httpOnly cookie on first load / refresh.
  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setStatus("authenticated");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const loggedInUser = await loginRequest(email, password);

    try {
      sessionStorage.removeItem("wahano.service");
    } catch {
      /* Storage unavailable */
    }
    setUser(loggedInUser);
    setStatus("authenticated");

    return loggedInUser;
  }, []);

  // Agents and drivers sign in with mobile number + password.
  const loginWithMobile = useCallback(
    async (phone: string, password: string, role?: string) => {
      const loggedInUser = await loginWithMobileRequest(phone, password, role);

      try {
        sessionStorage.removeItem("wahano.service");
      } catch {
        /* Storage unavailable */
      }
      setUser(loggedInUser);
      setStatus("authenticated");

      return loggedInUser;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === "authenticated",
      login,
      loginWithMobile,
      logout,
    }),
    [user, status, login, loginWithMobile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
