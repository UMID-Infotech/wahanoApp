import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useAuth } from "@/shared/context/AuthContext";
import { ROLE_HOME, type Role } from "@/shared/types/auth";

interface PrivateRouteProps {
  /** Roles allowed to see this page. Omit to allow any logged-in user. */
  allowedRoles?: readonly Role[];
  children: ReactNode;
}

export function PrivateRoute({ allowedRoles, children }: PrivateRouteProps) {
  const { user, status } = useAuth();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-brand" />
          <p className="mt-4 text-sm text-muted-foreground">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  // Not logged in -> login page
  if (!user) {
    return (
      <Navigate
        to={
          allowedRoles?.[0] === "driver"
            ? "/wahano/driver/login"
            : allowedRoles?.[0] === "on_role_agent"
              ? "/wahano/agent/login"
              : allowedRoles?.[0] === "off_role_agent"
                ? "/wahano/franchise/login"
                : "/login"
        }
        replace
      />
    );
  }

  // Logged in, but this page belongs to another role -> send to their own dashboard
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return <>{children}</>;
}
