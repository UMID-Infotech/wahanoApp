import { Link, useRouterState } from "@tanstack/react-router";
import {
  Banknote,
  BarChart3,
  CalendarCheck,
  Car,
  ChevronDown,
  CircleHelp,
  Globe,
  Info,
  LayoutDashboard,
  Layers,
  MessageSquareText,
  Tags,
  ShieldCheck,
  Ticket,
  UserCog,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Separator } from "@/shared/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";

type AdminPath =
  | "/admin/dashboard"
  | "/admin/enquiries"
  | "/admin/services"
  | "/admin/faqs"
  | "/admin/education"
  | "/admin/categories"
  | "/admin/wahano-safar-suraksha-plans"
  | "/admin/about"
  | "/admin/agents"
  | "/admin/coupons"
  | "/admin/coupon-usage"
  | "/admin/withdraw-requests"
  | "/admin/users"
  | "/admin/drivers";

interface SubMenuItem {
  title: string;
  icon: LucideIcon;
  path: AdminPath;
}

interface MenuItem {
  title: string;
  icon: LucideIcon;
  path?: AdminPath;
  // When set, the item is a dropdown that holds these pages (it has no page of its own)
  children?: SubMenuItem[];
}

// Items without a `path` (and without `children`) are placeholders for pages that will be built later.
const menuItems: MenuItem[] = [
  { title: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Enquiry", path: "/admin/enquiries", icon: MessageSquareText },
  {
    title: "Website",
    icon: Globe,
    children: [
      { title: "Manage Services", path: "/admin/services", icon: Layers },
      { title: "FAQs", path: "/admin/faqs", icon: CircleHelp },
      { title: "Education Videos", path: "/admin/education", icon: Video },
      { title: "Category", path: "/admin/categories", icon: Tags },
      {
        title: "Wahano Safar Suraksha Plans",
        path: "/admin/wahano-safar-suraksha-plans",
        icon: ShieldCheck,
      },
      { title: "About Us", path: "/admin/about", icon: Info },
    ],
  },
  { title: "Agents", path: "/admin/agents", icon: UserCog },
  { title: "Coupons", path: "/admin/coupons", icon: Ticket },
  { title: "Coupon Usage", path: "/admin/coupon-usage", icon: BarChart3 },
  {
    title: "Withdraw Requests",
    path: "/admin/withdraw-requests",
    icon: Banknote,
  },
  { title: "Users", path: "/admin/users", icon: Users },
  { title: "Purchase", path: "/admin/drivers", icon: Car },
  { title: "Bookings", icon: CalendarCheck },
];

const linkClassName =
  "w-full justify-start gap-3 px-4 text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-primary/90";

// A dropdown menu item (e.g. "Website") that expands to show its pages.
function SidebarGroup({
  item,
  onNavigate,
}: {
  item: MenuItem;
  onNavigate?: (() => void) | undefined;
}) {
  const Icon = item.icon;
  const children = item.children ?? [];
  const contentId = `admin-sidebar-group-${item.title.toLowerCase().replace(/\s+/g, "-")}`;

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  // The group holds the page that is open right now (also when it is a sub-page such as /admin/faqs/new)
  const isActive = children.some(
    (child) => pathname === child.path || pathname.startsWith(`${child.path}/`),
  );

  // Starts open when one of its pages is open; the admin can collapse / expand it by hand
  const [isOpen, setIsOpen] = useState(isActive);

  // Open it when the admin navigates to one of its pages from somewhere else
  useEffect(() => {
    if (isActive) setIsOpen(true);
  }, [isActive]);

  return (
    <div>
      <Button
        type="button"
        variant="ghost"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((current) => !current)}
        className={cn(
          "w-full justify-start gap-3 px-4 text-muted-foreground",
          isActive && "font-semibold text-foreground",
        )}
      >
        <Icon />
        {item.title}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "ml-auto transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </Button>

      {isOpen && (
        <div
          id={contentId}
          className="mt-1 ml-6 space-y-1 border-l border-border pl-2"
        >
          {children.map((child) => {
            const ChildIcon = child.icon;

            return (
              <Button
                key={child.title}
                asChild
                variant="ghost"
                className={cn(
                  linkClassName,
                  "h-auto min-h-9 whitespace-normal py-2 text-left",
                )}
              >
                <Link to={child.path} onClick={onNavigate}>
                  <ChildIcon />
                  <span className="min-w-0 break-words">{child.title}</span>
                </Link>
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 shrink-0 flex-col justify-center px-6">
        <h1 className="font-display text-lg font-extrabold tracking-wide">
          WAHANO
        </h1>
        <p className="text-xs text-muted-foreground">Admin Panel</p>
      </div>

      <Separator />

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;

          if (item.children) {
            return (
              <SidebarGroup
                key={item.title}
                item={item}
                onNavigate={onNavigate}
              />
            );
          }

          if (!item.path) {
            return (
              <Button
                key={item.title}
                variant="ghost"
                disabled
                className="w-full justify-start gap-3 px-4"
              >
                <Icon />
                {item.title}
                <Badge
                  variant="outline"
                  className="ml-auto text-[10px] uppercase"
                >
                  Soon
                </Badge>
              </Button>
            );
          }

          return (
            <Button
              key={item.title}
              asChild
              variant="ghost"
              className={linkClassName}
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

interface AdminSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminSidebar({ open, onOpenChange }: AdminSidebarProps) {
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
            <SheetDescription>Admin navigation menu</SheetDescription>
          </SheetHeader>

          <SidebarContent onNavigate={() => onOpenChange(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
