//
// "Sold Plans" page body for on-role and off-role agents: every Safar Suraksha plan a driver bought
// with the agent's referral coupon code — date of purchase, driver name, plan and expiry date.
import { CircleAlert } from "lucide-react";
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
  getMySoldPlans,
  type SoldPlan,
} from "@/features/agent/api/agentPanelService";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function AgentSoldPlansContent() {
  const [soldPlans, setSoldPlans] = useState<SoldPlan[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getMySoldPlans()
      .then((result) => active && setSoldPlans(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your sold plans.",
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
        <h1 className="text-3xl font-bold tracking-tight">Sold Plans</h1>
        <p className="mt-1 text-muted-foreground">
          Wahano Safar Suraksha plans that drivers bought using your referral
          code.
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
          <CardTitle>
            My Sold Plans
            {!isLoading && !error && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({soldPlans.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-10 w-full bg-muted" />
              ))}
            </div>
          ) : soldPlans.length === 0 ? (
            !error && (
              <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
                <p className="text-sm text-muted-foreground">
                  No plans sold yet. Share your referral code with drivers to
                  get started.
                </p>
              </div>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date of Purchase</TableHead>
                  <TableHead>Driver Name</TableHead>
                  <TableHead>Coupon / Discount</TableHead>
                  <TableHead>Wahano Safar Suraksha Plan</TableHead>
                  <TableHead>Expires On</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {soldPlans.map((sold) => (
                  <TableRow key={sold.applicationId}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(sold.purchasedAt)}
                    </TableCell>

                    <TableCell className="font-medium">
                      {sold.driverName}
                    </TableCell>

                    <TableCell>
                      {sold.couponCode ?? "—"} · ₹{sold.discountAmount ?? 0}
                    </TableCell>
                    <TableCell>{sold.planName}</TableCell>

                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-muted-foreground">
                          {formatDate(sold.expiryDate)}
                        </span>

                        {sold.isActive ? (
                          <Badge variant="outline">
                            {sold.daysLeft}{" "}
                            {sold.daysLeft === 1 ? "day" : "days"} left
                          </Badge>
                        ) : (
                          <Badge variant="destructive">Expired</Badge>
                        )}
                      </div>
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
