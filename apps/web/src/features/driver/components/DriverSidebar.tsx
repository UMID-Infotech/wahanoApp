//
// Sidebar of the driver panel: Dashboard, Plans and View Doc.
// Add new pages to `menuItems` (and to the `path` type) as they are built.
import { Link } from "@tanstack/react-router";
import {
  Route as RideIcon,
  FileText,
  Wallet,
  LayoutDashboard,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";

interface MenuItem {
  title: string;
  icon: LucideIcon;
  path:
    | "/driver/wallet"
    | "/driver/rides"
    | "/driver/subscriptions"
    | "/driver/dashboard"
    | "/driver/plans"
    | "/driver/documents"
    | "/driver/verification";
}

const menuItems: MenuItem[] = [
  { title: "Dashboard", path: "/driver/dashboard", icon: LayoutDashboard },
  { title: "My rides", path: "/driver/rides", icon: RideIcon },
  { title: "My Wallet", path: "/driver/wallet", icon: Wallet },
  { title: "Verification", path: "/driver/verification", icon: ShieldCheck },
  { title: "Plans", path: "/driver/plans", icon: ShieldCheck },
  {
    title: "Review subscriptions",
    path: "/driver/subscriptions",
    icon: ShieldCheck,
  },
  { title: "View Doc", path: "/driver/documents", icon: FileText },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 flex-col justify-center px-6">
        <h1 className="font-display text-lg font-extrabold tracking-wide">
          WAHANO
        </h1>
        <p className="text-xs text-muted-foreground">Driver Panel</p>
      </div>

      <Separator />

      <nav className="space-y-1 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Button
              key={item.title}
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
            >
              <Link to={item.path} onClick={onNavigate}>
                <Icon />
                {item.title}
              </Link>
            </Button>
          );
        })}
      </nav>
    </div>
  );
}

interface DriverSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DriverSidebar({ open, onOpenChange }: DriverSidebarProps) {
  return (
    <>
      {/* Desktop: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border panel-sidebar bg-surface lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile: slide-in drawer */}
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="left"
          className="w-64 gap-0 panel-sidebar bg-surface p-0 sm:max-w-64"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Driver navigation menu</SheetDescription>
          </SheetHeader>

          <SidebarContent onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
