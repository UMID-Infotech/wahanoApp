import type { ReactNode } from "react";
import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";
import { ROLES } from "@/shared/types/auth";
import { PanelLayout } from "@/shared/components/PanelLayout";
import { AgentSidebar } from "./components/AgentSidebar";
import { AgentHeader } from "./components/AgentHeader";
export function AgentLayout({
  children,
  role,
}: {
  children: ReactNode;
  role: typeof ROLES.ON_ROLE_AGENT | typeof ROLES.OFF_ROLE_AGENT;
}) {
  return (
    <PrivateRoute allowedRoles={[role]}>
      <PanelLayout Sidebar={AgentSidebar} Header={AgentHeader}>
        {children}
      </PanelLayout>
    </PrivateRoute>
  );
}
