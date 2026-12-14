// wahano-insurance/src/layouts/DriverLayout.tsx
//
// Sidebar + header layout for the driver panel (same structure as AdminLayout / AgentLayout).
// Pages are passed as children because each driver page is its own route.
import { useState, type ReactNode } from "react";

import { DriverHeader } from "@/components/driver/DriverHeader";
import { DriverSidebar } from "@/components/driver/DriverSidebar";

export function DriverLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DriverSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="min-h-screen lg:ml-64">
        <DriverHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
