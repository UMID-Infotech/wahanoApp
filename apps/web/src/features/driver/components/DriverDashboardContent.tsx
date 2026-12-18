import { Activation, waiting } from "@/services/third-party/safar-suraksha/Activation";
//
// Dashboard page body for drivers, rendered inside the driver layout.
//   - Alert at the top for every plan that is about to expire (30 days or fewer left) + Renew
//   - Stat cards: 1) the driver's active plan, 2) days left until it has to be renewed
//     (turns red with a Renew button when 30 days or fewer are left)
//   (the table of every purchased plan is on its own page: /driver/plans, "Plans" in the sidebar)
import { Link } from "@tanstack/react-router";
import {
  CalendarClock,
  CircleAlert,
  ExternalLink,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";

import { RenewButton } from "@/features/driver/components/RenewButton";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useAuth } from "@/shared/context/AuthContext";
import {
  getMySafarSuraksha,
  type DriverSafarSuraksha,
} from "@/features/driver/api/driverService";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDays = (days: number): string =>
  `${days} ${days === 1 ? "day" : "days"}`;

export function DriverDashboardContent() {
  const { user } = useAuth();

  const [safarSuraksha, setSafarSuraksha] =
    useState<DriverSafarSuraksha | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getMySafarSuraksha()
      .then((result) => active && setSafarSuraksha(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load your plan.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const plan = safarSuraksha?.activePlan ?? null;
  const expiredPlan = safarSuraksha?.lastExpiredPlan ?? null;
  const plans = safarSuraksha?.plans ?? [];

  // Plans that are still running but have 30 days or fewer left (soonest first)
  const expiringPlans = plans
    .filter((item) => item.isExpiringSoon && !item.isRenewed && !waiting(item))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const planExpiringSoon = Boolean(plan && !waiting(plan) && plan.needsRenewal);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Welcome, {user.name}.</p>
        </div>

        {/* Opens the public website ("/") in a new tab */}
        <Button asChild variant="outline">
          <a href="/" target="_blank" rel="noopener noreferrer">
            <ExternalLink />
            Visit website
          </a>
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* About-to-expire alerts */}
      {expiringPlans.map((item) => (
        <Alert
          key={item.applicationNumber}
          variant="destructive"
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />

            <div>
              <AlertTitle>Plan about to expire</AlertTitle>
              <AlertDescription>
                Your {item.planName} plan is about to expire in{" "}
                {formatDays(item.daysLeft)} (on {formatDate(item.expiryDate)}).
                Renew it to stay covered.
              </AlertDescription>
            </div>
          </div>

          <RenewButton
            plan={item}
            className="shrink-0 self-start sm:self-center"
          />
        </Alert>
      ))}

      <div className="grid gap-5 sm:grid-cols-2">
        {/* 1st card: active plan */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Plan</CardTitle>
            <ShieldCheck className="h-5 w-5 text-muted-foreground" />
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <Skeleton className="h-9 w-40 bg-muted" />
            ) : plan ? (
              <>
                <div className="text-2xl font-bold leading-tight">
                  {plan.planName}
                </div>
                <div className="text-sm">
                  <Activation plan={plan} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {plan.providerName} · Purchased {formatDate(plan.startDate)}
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold leading-tight text-muted-foreground">
                  No active plan
                </div>
                <Button asChild size="sm" className="mt-3">
                  <Link to="/wahano-safar-suraksha">View plans</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* 2nd card: days left to renew (red + Renew button when 30 days or fewer are left) */}
        <Card
          className={
            planExpiringSoon
              ? "border-destructive/50 bg-destructive/5"
              : undefined
          }
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Renew Days Left
            </CardTitle>
            <CalendarClock
              className={`h-5 w-5 ${planExpiringSoon ? "text-destructive" : "text-muted-foreground"}`}
            />
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <Skeleton className="h-9 w-24 bg-muted" />
            ) : plan && waiting(plan) ? (
              <p>Awaiting activation confirmation</p>
            ) : plan ? (
              <>
                <div
                  className={`text-3xl font-bold ${planExpiringSoon ? "text-destructive" : ""}`}
                >
                  {plan.daysLeft}{" "}
                  <span className="text-lg font-medium">
                    {plan.daysLeft === 1 ? "day" : "days"}
                  </span>
                </div>
                <p
                  className={`mt-1 text-sm ${planExpiringSoon ? "text-destructive" : "text-muted-foreground"}`}
                >
                  Renew by {formatDate(plan.expiryDate)}
                </p>
                {planExpiringSoon && (
                  <RenewButton plan={plan} className="mt-3" />
                )}
              </>
            ) : expiredPlan ? (
              <>
                <div className="text-3xl font-bold text-destructive">
                  0 days
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {expiredPlan.planName} ended on{" "}
                  {formatDate(expiredPlan.expiryDate)}
                </p>
                {waiting(expiredPlan) ? <Activation plan={expiredPlan} /> : <RenewButton plan={expiredPlan} className="mt-3" />}
              </>
            ) : (
              <>
                <div className="text-3xl font-bold text-muted-foreground">
                  —
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Get a plan to see your renewal date.
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
