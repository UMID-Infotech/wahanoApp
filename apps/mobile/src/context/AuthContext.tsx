// apps/mobile/src/context/AuthContext.tsx
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { fetchCurrentUser } from "../api/authApi";
import { DRIVER_ROLE } from "../constants/authConstants";
import type { SessionUser } from "../types/Driver";

export type SessionStatus = "loading" | "authenticated" | "guest";

export interface AuthContextValue {
  status: SessionStatus;
  user: SessionUser | null;
  // Call again after a login to re-check the session.
  refreshSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUser();

      // Only drivers may use this app.
      if (currentUser.role !== DRIVER_ROLE) {
        setUser(null);
        setStatus("guest");
        return;
      }

      setUser(currentUser);
      setStatus("authenticated");
    } catch {
      // 401 (not logged in), no network or timeout: show the guest header.
      setUser(null);
      setStatus("guest");
    }
  }, []);

  // Restore the session once when the app opens.
  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, refreshSession }),
    [status, user, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}