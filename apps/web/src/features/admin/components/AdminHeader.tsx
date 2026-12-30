import { PageHelp } from "../Tutorials";
import { companySettingsLink } from "../navigation";
import { useScope } from "@/features/admin/scope";
import { usePanelNavigation } from "../usePanelNavigation";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  House,
  ChevronRight,
} from "lucide-react";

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

interface AdminHeaderProps {
  compact: boolean;
  toggle: () => void;
  onMenuClick: () => void;
}

export function AdminHeader({
  onMenuClick,
  compact,
  toggle,
}: AdminHeaderProps) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const scope = useScope();
  const dashboard = path === "/admin/dashboard";
  const { active: page, staff, home } = usePanelNavigation();
  const cache = useQueryClient();
  const action = path.startsWith("/admin/partners/")
    ? "Partner profile"
    : path.endsWith("/edit")
      ? "Edit"
      : path.endsWith("/new")
        ? "New"
        : "";
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    if (staff) cache.clear();
    await navigate({ to: "/login", replace: true });
  };

  const initials = (user?.name ?? "AD")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open menu"
        >
          <Menu />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          className="hidden lg:flex"
          aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
        >
          {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
        <nav
          aria-label="Breadcrumb"
          className={
            "flex min-w-0 items-center gap-2 text-sm text-copy-500 " +
            (dashboard ? "xl:hidden" : "")
          }
        >
          <Link to={home} aria-label="Home" className="hidden sm:block">
            <House className="size-4" />
          </Link>
          <ChevronRight className="hidden size-4 sm:block" />
          <span className="hidden sm:inline">{page.group}</span>
          <ChevronRight className="hidden size-4 sm:block" />
          <Link
            to={staff ? home : page.link.path}
            {...(staff ? { hash: page.link.path.slice(7) } : {})}
            className="truncate font-semibold text-primary"
          >
            {page.link.label}
          </Link>
          {action && (
            <>
              <ChevronRight className="size-4" />
              {action}
            </>
          )}
        </nav>
      </div>

      {dashboard && (
        <div
          className="hidden min-w-0 flex-1 xl:block"
          ref={scope.setReportHeader}
        />
      )}
      {!staff && (
        <>
          <PageHelp path={page.link.path} />
          {page.link.path !== "/admin/terms" && (
            <select
              aria-label="Business service"
              className={
                "mx-2 h-10 w-[38vw] max-w-60 shrink-0 truncate rounded-lg border bg-surface px-2 text-sm font-semibold text-primary " +
                (dashboard ? "xl:w-40" : "")
              }
              value={scope.id}
              onChange={(e) => scope.choose(e.target.value)}
            >
              <option value="">All Services</option>
              {scope.services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                  {s.isActive ? "" : " (inactive)"}
                </option>
              ))}
            </select>
          )}
        </>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label="Account menu"
            variant="ghost"
            className="h-auto gap-3 px-2 py-2"
          >
            <Avatar>
              <AvatarFallback className="bg-primary font-bold text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div
              className={
                dashboard
                  ? "hidden text-left 2xl:block"
                  : "hidden text-left md:block"
              }
            >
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

          {user?.role === "admin" && (
            <DropdownMenuItem
              onSelect={() => void navigate({ to: companySettingsLink.path })}
            >
              <companySettingsLink.icon />
              {companySettingsLink.label}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={handleLogout}
            className="focus:bg-destructive/10"
          >
            <LogOut />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
