import { useState, type ComponentType, type ReactNode } from "react";

interface PanelProps {
  Sidebar: ComponentType<{
    open: boolean;
    onOpenChange: (open: boolean) => void;
  }>;
  Header: ComponentType<{ onMenuClick: () => void }>;
  children: ReactNode;
}

export function PanelLayout({ Sidebar, Header, children }: PanelProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
      <div className="min-w-0 lg:ml-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
