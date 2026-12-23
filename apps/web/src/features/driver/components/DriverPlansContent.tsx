//
// "Plans" page body for drivers: every Safar Suraksha plan the driver purchased.
// A plan that is about to expire (30 days or fewer left) or has expired is shown in red with a
// Renew button in the last column.
import { Link } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { RenewButton } from "@/features/driver/components/RenewButton";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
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
  getMySafarSuraksha,
  type DriverPlan,
} from "@/features/driver/api/driverService";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDays = (days: number): string =>
  `${days} ${days === 1 ? "day" : "days"}`;

export function DriverPlansContent() {
  const [plans, setPlans] = useState<DriverPlan[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getMySafarSuraksha()
      .then((result) => active && setPlans(result.plans))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load your plans.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Plans</h1>
        <p className="mt-1 text-muted-foreground">
          All the Wahano Safar Suraksha plans you have purchased.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>My Wahano Safar Suraksha Plans</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : plans.length === 0 ? (
            !error && (
              <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg border border-dashed">
                <p className="text-sm text-muted-foreground">
                  You have not purchased any plan yet.
                </p>
                <Button asChild size="sm">
                  <Link to="/wahano-safar-suraksha">View plans</Link>
                </Button>
              </div>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Application No.</TableHead>
                  <TableHead>Purchased</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Renew</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {plans.map((item) => {
                  const red = item.needsRenewal;
                  const pending =
                    item.activationStatus === "pending" ||
                    item.activationStatus === "attention";
                  const muted = red ? "" : "text-muted-foreground";

                  return (
                    <TableRow
                      key={item.applicationNumber}
                      className={
                        red
                          ? "bg-destructive/10 text-destructive hover:bg-destructive/15"
                          : undefined
                      }
                    >
                      <TableCell className="font-medium">
                        {item.planName}
                      </TableCell>
                      <TableCell className={muted}>
                        {item.providerName}
                      </TableCell>
                      <TableCell className={`font-mono text-xs ${muted}`}>
                        {item.applicationNumber}
                      </TableCell>
                      <TableCell className={muted}>
                        {pending ? "—" : formatDate(item.startDate)}
                      </TableCell>
                      <TableCell className={muted}>
                        {pending ? "—" : formatDate(item.expiryDate)}
                      </TableCell>
                      <TableCell>
                        {pending ? (
                          <Badge variant="outline">
                            {item.activationStatus === "attention"
                              ? "Contact support"
                              : "Activation pending"}
                          </Badge>
                        ) : item.activationStatus === "scheduled" ? (
                          <Badge variant="outline">Scheduled</Badge>
                        ) : !item.isActive ? (
                          <Badge
                            variant={item.isRenewed ? "outline" : "destructive"}
                          >
                            {item.isRenewed ? "Renewed" : "Expired"}
                          </Badge>
                        ) : item.isExpiringSoon && !item.isRenewed ? (
                          <Badge variant="destructive" className="text-paper">
                            Expires in {formatDays(item.daysLeft)}
                          </Badge>
                        ) : (
                          <Badge>Active</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {red && <RenewButton plan={item} />}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
