import type { ReactNode } from "react";
import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";
import { ROLES } from "@/shared/types/auth";
import { PanelLayout } from "@/shared/components/PanelLayout";
import { DriverSidebar } from "./components/DriverSidebar";
import { DriverHeader } from "./components/DriverHeader";
export function DriverLayout({ children }: { children: ReactNode }) {
  return (
    <PrivateRoute allowedRoles={[ROLES.DRIVER]}>
      <PanelLayout Sidebar={DriverSidebar} Header={DriverHeader}>
        {children}
      </PanelLayout>
    </PrivateRoute>
  );
}
