import { useCompany } from "@/shared/api/companySettings";
//
// Top bar shared by the on-role and off-role agent panels (name menu + logout).
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, LogOut, Menu } from "lucide-react";

import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { useAuth } from "@/shared/context/AuthContext";
import { ROLE_LABELS } from "@/shared/types/auth";

interface AgentHeaderProps {
  onMenuClick: () => void;
}

export function AgentHeader({ onMenuClick }: AgentHeaderProps) {
  const company = useCompany();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    await navigate({
      to:
        user?.role === "off_role_agent"
          ? "/wahano/franchise/login"
          : "/wahano/agent/login",
      replace: true,
    });
  };

  const initials = (user?.name ?? "AG")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-surface px-4 sm:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open menu"
        >
          <Menu />
        </Button>

        <div>
          <h2 className="text-xl font-semibold">
            {user ? ROLE_LABELS[user.role] : "Agent"}
          </h2>
          <p className="hidden text-sm text-muted-foreground sm:block">
            {company?.brandName ?? "WAHANO"} Agent Panel
          </p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-auto gap-3 px-2 py-2">
            <Avatar>
              <AvatarFallback className="bg-primary font-bold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="hidden text-left md:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs font-normal text-muted-foreground">
                {user ? ROLE_LABELS[user.role] : ""}
              </p>
            </div>

            <ChevronDown className="hidden text-muted-foreground md:block" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs font-normal text-muted-foreground">
              {user?.email}
            </p>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleLogout}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <LogOut />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
