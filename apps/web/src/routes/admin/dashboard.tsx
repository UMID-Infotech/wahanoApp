import { useScope } from "@/features/admin/scope";
import { Business } from "@/features/admin/components/Business";
import { ROLE_LABELS } from "@/shared/types/auth";
import { useSalesPeriod } from "@/features/admin/salesPeriod";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarClock,
  Car,
  MessageSquareText,
  Store,
  UserCog,
  Users,
  ShieldCheck,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { getAdminDashboard } from "@/features/admin/api/adminService";
import { getDriverRegistrations } from "@/shared/api/driverRegistrationService";
import { getAdminEnquiries } from "@/shared/api/enquiryService";
import { getAgentRequests } from "@/shared/api/agentRequestService";
import { PeriodPicker } from "@/features/admin/components/PeriodPicker";
import { RevenueChart } from "@/features/admin/components/RevenueChart";
import { includesDay } from "@/features/admin/period";
import { cn } from "@/shared/lib/utils";

export const Route = createFileRoute("/admin/dashboard")({
  component: Dashboard,
});
const money = (amount: number) =>
  "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
const roles = {
  on_role_agent: "Agent",
  off_role_agent: ROLE_LABELS.off_role_agent,
  admin: "Admin",
  sub_admin: "Sub-Admin",
  driver: "Driver",
};
const panel =
  "min-w-0 rounded-2xl border border-copy-200 bg-surface p-5 shadow-sm";
async function load() {
  const [summary, orders, enquiries, requests] = await Promise.allSettled([
    getAdminDashboard(),
    getDriverRegistrations(),
    getAdminEnquiries(),
    getAgentRequests(),
  ]);
  return {
    summary: summary.status === "fulfilled" ? summary.value : null,
    orders: orders.status === "fulfilled" ? orders.value.registrations : null,
    enquiries:
      enquiries.status === "fulfilled"
        ? enquiries.value.filter((e) => e.status === "new").length
        : null,
    requests:
      requests.status === "fulfilled"
        ? requests.value.filter((r) => r.followUpStatus === "pending").length
        : null,
  };
}
function Dashboard() {
  const scope = useScope();
  const [show, set] = useState(false);
  return (
    <Business
      extra={
        !scope.id && (
          <details onToggle={(e) => set(e.currentTarget.open)}>
            <summary className="cursor-pointer font-semibold">
              Account history & Safar applications · by application date
            </summary>
            {show && <Legacy />}
          </details>
        )
      }
    />
  );
}
function Legacy() {
  const { period, setPeriod } = useSalesPeriod();
  const [data, setData] = useState<Awaited<ReturnType<typeof load>>>();
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let live = true;
    setData(undefined);
    load().then((d) => {
      if (live) setData(d);
    });
    return () => {
      live = false;
    };
  }, [refresh]);
  if (!data)
    return (
      <div className="space-y-5" aria-label="Loading dashboard" role="status">
        <Skeleton className="h-12 w-56" />
        <Skeleton className="h-28" />
        <Skeleton className="h-72" />
      </div>
    );
  const stats = data.summary?.stats;
  const orders = (data.orders ?? []).filter((row) =>
    includesDay(row.createdAt, period),
  );
  const cards = [
    {
      label: "Drivers",
      count: stats?.drivers,
      icon: Car,
      to: "/admin/driver-directory",
      tone: "bg-brand-100 text-brand-700",
    },
    {
      label: "Agents",
      count: stats?.onRoleAgents,
      icon: UserCog,
      to: "/admin/agents",
      tone: "bg-success-50 text-success-700",
    },
    {
      label: "Franchises",
      count: stats?.offRoleAgents,
      icon: Store,
      to: "/admin/franchises",
      tone: "bg-review-50 text-review-700",
    },
    {
      label: "Total users",
      count: stats?.totalUsers,
      icon: Users,
      to: "/admin/users",
      tone: "bg-highlight-50 text-highlight-700",
    },
  ] as const;
  const tasks = [
    {
      label: "New enquiries",
      count: data.enquiries,
      icon: MessageSquareText,
      to: "/admin/enquiries",
    },
    {
      label: "Agent requests",
      count: data.requests,
      icon: ClipboardList,
      to: "/admin/agent-requests",
    },
    {
      label: "Renewals within 30 days",
      count: stats?.upcomingRenewals,
      icon: CalendarClock,
      to: "/admin/drivers",
    },
    {
      label: "Active Safar Suraksha plans",
      count: stats?.activeSafarSuraksha,
      icon: ShieldCheck,
      to: "/admin/drivers",
    },
  ] as const;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Account history & Safar applications
          </h2>
          <p className="mt-1 text-sm text-copy-500">People and operations</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setRefresh((n) => n + 1)}
          aria-label="Refresh dashboard"
        >
          <RefreshCw />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>
      {Object.values(data).includes(null) && (
        <p
          role="alert"
          className="rounded-lg bg-warning-50 p-3 text-sm text-warning-800"
        >
          Some dashboard data is unavailable. Refresh to try again.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {cards.map(({ label, count, icon: Icon, tone, to }) => (
          <Link
            key={label}
            to={to}
            className={cn(
              panel,
              "group relative flex flex-col gap-3 p-4 transition hover:border-brand-300 hover:shadow-md sm:flex-row sm:items-center sm:p-5",
            )}
          >
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-xl sm:size-12",
                tone,
              )}
            >
              <Icon className="size-6" strokeWidth={1.7} />
            </span>
            <div>
              <div className="text-sm font-medium text-copy-500">{label}</div>
              <div className="mt-0.5 text-3xl font-bold tracking-tight tabular-nums">
                {count?.toLocaleString("en-IN") ?? "—"}
              </div>
            </div>
            <ArrowUpRight className="absolute top-4 right-4 size-4 text-copy-400 group-hover:text-primary" />
          </Link>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Safar Suraksha sales</h2>
            <PeriodPicker value={period} onChange={setPeriod} />
          </div>
          <RevenueChart rows={data.orders} period={period} />
        </section>
        <section className={cn(panel, "flex flex-col")}>
          <h2 className="text-lg font-bold">Operations</h2>
          <p className="mt-1 text-xs text-copy-500">
            Current totals across all dates
          </p>
          <div className="mt-4 grid flex-1 divide-y">
            {tasks.map(({ label, count, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                className="group flex items-center gap-3 py-3 text-sm font-medium hover:text-primary"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-primary">
                  <Icon className="size-[18px]" />
                </span>
                {label}
                <strong className="ml-auto text-lg tabular-nums">
                  {count ?? "—"}
                </strong>
                <ArrowRight className="size-4 shrink-0 text-copy-400 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className={panel}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">Recent applications</h2>
            <Link
              className="text-sm font-medium text-primary hover:underline"
              to="/admin/drivers"
            >
              View all
            </Link>
          </div>
          <p className="mt-1 text-xs text-copy-500">
            Selected sales period · IST
          </p>
          <ul className="mt-3 divide-y">
            {orders.slice(0, 5).map((row) => (
              <li
                key={row._id}
                className="grid grid-cols-[1fr_auto] items-center gap-2 py-3 text-sm sm:grid-cols-[1fr_auto_7rem]"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold">{row.name}</div>
                  <div className="truncate text-xs text-copy-500">
                    {row.planName} · {dateLabel(row.createdAt)}
                  </div>
                </div>
                <span className="font-semibold tabular-nums">
                  {money(row.totalAmount)}
                </span>
                <span
                  className={cn(
                    "w-fit rounded-full px-2.5 py-1 text-xs font-medium capitalize sm:justify-self-end",
                    row.status === "confirmed"
                      ? "bg-success-50 text-success-800"
                      : row.status === "pending"
                        ? "bg-warning-50 text-warning-800"
                        : "bg-danger-50 text-danger-800",
                  )}
                >
                  {row.status}
                </span>
              </li>
            ))}
          </ul>
          {!orders.length && (
            <p className="py-6 text-sm text-copy-500">
              {data.orders
                ? "No applications during this period."
                : "Applications unavailable."}
            </p>
          )}
        </section>
        <section className={panel}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent users</h2>
            <Link
              className="text-sm font-medium text-primary hover:underline"
              to="/admin/users"
            >
              View all
            </Link>
          </div>
          <p className="mt-1 text-xs text-copy-500">
            {stats?.activeUsers ?? "—"} active users · {stats?.admins ?? "—"}{" "}
            admins
          </p>
          <ul className="mt-3 divide-y">
            {data.summary?.recentUsers.map((user) => (
              <li
                key={user._id}
                className="flex items-center gap-3 py-3 text-sm"
              >
                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-primary">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-copy-500">
                    {roles[user.role]} · {dateLabel(user.createdAt)}
                  </p>
                  <a
                    className="block truncate text-xs text-copy-500 hover:underline"
                    href={"mailto:" + user.email}
                  >
                    {user.email}
                  </a>
                </div>
                <span className="ml-auto text-xs text-copy-600 capitalize">
                  {user.status}
                </span>
              </li>
            ))}
          </ul>
          {!data.summary?.recentUsers.length && (
            <p className="mt-5 text-sm text-copy-500">
              No recent users available.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
