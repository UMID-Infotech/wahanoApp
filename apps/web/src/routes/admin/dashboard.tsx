import { createFileRoute } from "@tanstack/react-router";
import {
  BriefcaseBusiness,
  CalendarClock,
  Car,
  CircleAlert,
  ClipboardCheck,
  IndianRupee,
  ShieldCheck,
  Ticket,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  getAdminDashboard,
  type AdminDashboardData,
} from "@/features/admin/api/adminService";
import { ROLE_LABELS, type UserStatus } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboard,
});

const STATUS_BADGE_VARIANT: Record<
  UserStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  active: "default",
  pending: "secondary",
  inactive: "outline",
  suspended: "destructive",
};

const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getAdminDashboard()
      .then((result) => active && setData(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load dashboard.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const cards: { title: string; value: number | string; icon: LucideIcon }[] = [
    { title: "Total Users", value: data?.stats.totalUsers ?? 0, icon: Users },
    {
      title: "On-Role Agents",
      value: data?.stats.onRoleAgents ?? 0,
      icon: BriefcaseBusiness,
    },
    {
      title: "Off-Role Agents",
      value: data?.stats.offRoleAgents ?? 0,
      icon: UserPlus,
    },
    {
      title: "Active Wahano Safar Suraksha Plans",
      value: data?.stats.activeSafarSuraksha ?? 0,
      icon: ShieldCheck,
    },
    {
      title: "Wahano Safar Suraksha Renewals Due",
      value: data?.stats.upcomingRenewals ?? 0,
      icon: CalendarClock,
    },
    {
      title: "Total Revenue",
      value: formatRupees(data?.stats.totalRevenue ?? 0),
      icon: IndianRupee,
    },
    { title: "Drivers", value: data?.stats.drivers ?? 0, icon: Car },
    {
      title: "Drivers Registered",
      value: data?.stats.driverRegistrations ?? 0,
      icon: ClipboardCheck,
    },
    {
      title: "Registered With Coupon",
      value: data?.stats.couponRegistrations ?? 0,
      icon: Ticket,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome to Wahano administration.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {item.title}
                </CardTitle>
                <Icon className="h-5 w-5 text-muted-foreground" />
              </CardHeader>

              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-9 w-16 bg-muted" />
                ) : (
                  <div className="text-3xl font-bold">{item.value}</div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Users</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : !data || data.recentUsers.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No users available yet.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {data.recentUsers.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                    <TableCell>
                      <Badge
                        variant={STATUS_BADGE_VARIANT[user.status]}
                        className="capitalize"
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
