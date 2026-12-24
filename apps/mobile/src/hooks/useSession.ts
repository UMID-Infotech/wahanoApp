// apps/mobile/src/hooks/useSession.ts
import { useContext } from "react";

import { AuthContext, type AuthContextValue } from "../context/AuthContext";

export function useSession(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useSession must be used inside <AuthProvider>.");
  }

  return context;
}