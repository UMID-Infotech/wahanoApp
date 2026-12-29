import { useCompany } from "@/shared/api/companySettings";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";
import { usePanelNavigation } from "../usePanelNavigation";

function Navigation({
  compact = false,
  close,
}: {
  compact?: boolean;
  close?: () => void;
}) {
  const company = useCompany();
  const brand = company?.brandName ?? "WAHANO";
  const { staff, menu, active, home } = usePanelNavigation();
  const path = active.link.path;
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    setHidden((prev) => prev.filter((x) => x !== active.group));
  }, [active.group, path]);
  return (
    <div className="flex h-full flex-col">
      <Link
        to={home}
        onClick={close}
        className={cn(
          "flex h-20 shrink-0 items-center gap-3 border-b",
          compact ? "justify-center" : "px-5",
        )}
        aria-label={brand + " dashboard"}
      >
        <span className="relative grid size-10 place-items-center text-2xl font-bold">
          {brand.charAt(0)}
          <img
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
            src={company?.logoUrl || "/logo/favicon.png"}
            className={
              "absolute inset-0 size-10 rounded-xl object-contain p-1 " +
              (company?.logoUrl ? "bg-brand-950" : "bg-paper")
            }
            alt=""
          />
        </span>
        {!compact && (
          <div>
            <div className="font-display text-lg font-extrabold tracking-wider">
              {brand}
            </div>
            <div className="text-xs text-muted-foreground">
              {staff ? "Sub-admin panel" : "Admin panel"}
            </div>
          </div>
        )}
      </Link>
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-3"
      >
        {menu.map(({ title, links }) => {
          const expanded = compact || !hidden.includes(title);
          return (
            <section
              key={title}
              className={cn(
                "space-y-1 pb-2",
                compact && "mb-2 border-b last:border-0",
              )}
            >
              {!compact && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold tracking-widest text-muted-foreground uppercase hover:text-paper"
                  onClick={() =>
                    setHidden(
                      expanded
                        ? [...hidden, title]
                        : hidden.filter((x) => x !== title),
                    )
                  }
                >
                  {title}
                  <ChevronDown
                    className={cn("size-4", !expanded && "-rotate-90")}
                  />
                </button>
              )}
              {expanded &&
                links.map(({ path: to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={staff ? home : to}
                    {...(staff ? { hash: to.slice(7) } : {})}
                    aria-label={label}
                    title={compact ? label : undefined}
                    onClick={close}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2",
                      compact && "justify-center",
                      active.link.path === to
                        ? "bg-brand-highlight text-brand shadow-nav-active"
                        : "text-brand-100 hover:bg-accent hover:text-paper",
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" aria-hidden />
                    {!compact && label}
                  </Link>
                ))}
            </section>
          );
        })}
      </nav>
    </div>
  );
}
export function AdminSidebar({
  open,
  onOpenChange,
  compact,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  compact: boolean;
}) {
  return (
    <>
      <aside
        className={cn(
          "panel-sidebar fixed inset-y-0 left-0 z-40 hidden bg-surface lg:block",
          compact ? "w-20" : "w-64",
        )}
      >
        <Navigation compact={compact} />
      </aside>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="left"
          className="panel-sidebar w-72 max-w-[90vw] bg-surface p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Admin navigation menu</SheetDescription>
          </SheetHeader>
          <Navigation close={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
