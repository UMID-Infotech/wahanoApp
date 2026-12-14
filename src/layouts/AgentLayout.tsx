// wahano-insurance/src/layouts/AgentLayout.tsx
//
// Sidebar + header layout shared by the on-role and off-role agent dashboards
// (same structure as AdminLayout, but pages are passed as children because each
// agent dashboard is its own route).
import { useState, type ReactNode } from "react";

import { AgentHeader } from "@/components/agent/AgentHeader";
import { AgentSidebar } from "@/components/agent/AgentSidebar";

export function AgentLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AgentSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      <div className="min-h-screen lg:ml-64">
        <AgentHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
