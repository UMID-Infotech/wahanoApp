//
// Sidebar shared by the on-role and off-role agent panels.
// Items: Dashboard, Enquiry (on-role agents only), Sold Plans, Earnings and Accounts
// (all link to the logged-in agent's own pages).
import { Link } from "@tanstack/react-router";
import {
  Landmark,
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
  Wallet,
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
import { useAuth } from "@/shared/context/AuthContext";
import { ROLE_HOME, ROLE_LABELS, ROLES } from "@/shared/types/auth";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();

  // Off-role agents do not get the Enquiry option
  const showEnquiry = user?.role === ROLES.ON_ROLE_AGENT;

  const soldPlansPath =
    user?.role === ROLES.ON_ROLE_AGENT
      ? "/on-role-agent/sold-plans"
      : "/off-role-agent/sold-plans";

  const earningsPath =
    user?.role === ROLES.ON_ROLE_AGENT
      ? "/on-role-agent/earnings"
      : "/off-role-agent/earnings";

  const accountsPath =
    user?.role === ROLES.ON_ROLE_AGENT
      ? "/on-role-agent/accounts"
      : "/off-role-agent/accounts";

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 flex-col justify-center px-6">
        <h1 className="font-display text-lg font-extrabold tracking-wide">
          WAHANO
        </h1>
        <p className="text-xs text-muted-foreground">
          {user ? `${ROLE_LABELS[user.role]} Panel` : "Agent Panel"}
        </p>
      </div>

      <Separator />

      <nav className="space-y-1 p-4">
        {user && (
          <>
            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
            >
              <Link to={ROLE_HOME[user.role]} onClick={onNavigate}>
                <LayoutDashboard />
                Dashboard
              </Link>
            </Button>

            {showEnquiry && (
              <Button
                asChild
                variant="ghost"
                className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
              >
                <Link to="/on-role-agent/enquiries" onClick={onNavigate}>
                  <MessageSquareText />
                  Enquiry
                </Link>
              </Button>
            )}

            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
            >
              <Link to={soldPlansPath} onClick={onNavigate}>
                <ShieldCheck />
                Sold Plans
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
            >
              <Link to={earningsPath} onClick={onNavigate}>
                <Wallet />
                Earnings
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              className="w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90"
            >
              <Link to={accountsPath} onClick={onNavigate}>
                <Landmark />
                Accounts
              </Link>
            </Button>
          </>
        )}
      </nav>
    </div>
  );
}

interface AgentSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AgentSidebar({ open, onOpenChange }: AgentSidebarProps) {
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
            <SheetDescription>Agent navigation menu</SheetDescription>
          </SheetHeader>

          <SidebarContent onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
