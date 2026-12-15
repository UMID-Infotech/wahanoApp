//
// /admin/coupon-usage — for every coupon: how many driver registrations used it.
// Click a row's "View drivers" button to see which drivers used that coupon.
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert, ChevronDown, ChevronUp } from "lucide-react";
import { Fragment, useEffect, useState } from "react";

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
  getCouponUsage,
  type CouponUsageData,
} from "@/shared/api/driverRegistrationService";
import { ROLE_LABELS } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/coupon-usage")({
  component: AdminCouponUsagePage,
});

const formatRupees = (amount: number | null | undefined): string =>
  `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminCouponUsagePage() {
  const [data, setData] = useState<CouponUsageData | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getCouponUsage()
      .then((result) => active && setData(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load coupon usage.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const coupons = data?.coupons ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Coupon Usage</h1>
        <p className="mt-1 text-muted-foreground">
          How many driver registrations each agent coupon has been used in.
          Cancelled orders are not counted.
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
            Coupons{" "}
            {!isLoading && data && (
              <span className="font-normal text-muted-foreground">
                ({data.stats.couponsUsed} of {data.stats.totalCoupons} used ·{" "}
                {data.stats.totalRegistrations} driver registrations)
              </span>
            )}
          </CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No coupons created yet.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Coupon code</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">
                    Driver registrations
                  </TableHead>
                  <TableHead className="text-right">
                    Total discount given
                  </TableHead>
                  <TableHead className="text-right">Agent earned</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-40 text-right">Drivers</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {coupons.map((coupon, index) => {
                  const isOpen = openId === coupon._id;

                  return (
                    <Fragment key={coupon._id}>
                      <TableRow>
                        <TableCell className="text-muted-foreground">
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-mono font-semibold">
                          {coupon.code}
                        </TableCell>
                        <TableCell className="min-w-36 font-medium">
                          {coupon.agent?.name ?? (
                            <span className="font-semibold">Admin</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {coupon.agent
                            ? ROLE_LABELS[coupon.agent.role]
                            : "Admin"}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          {formatRupees(coupon.couponAmount)}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {coupon.registrations}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          {formatRupees(coupon.totalDiscount)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          {formatRupees(coupon.totalCommission)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`capitalize ${
                              coupon.status === "active"
                                ? "border-success-300 bg-success-50 text-success-800"
                                : "border-danger-300 bg-danger-50 text-danger-800"
                            }`}
                          >
                            {coupon.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={coupon.registrations === 0}
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenId(isOpen ? null : coupon._id)
                            }
                          >
                            {isOpen ? <ChevronUp /> : <ChevronDown />}
                            {isOpen ? "Hide" : "View drivers"}
                          </Button>
                        </TableCell>
                      </TableRow>

                      {isOpen && (
                        <TableRow>
                          <TableCell />
                          <TableCell colSpan={9} className="bg-muted/40">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Registered</TableHead>
                                  <TableHead>Application</TableHead>
                                  <TableHead>Driver</TableHead>
                                  <TableHead>Contact number</TableHead>
                                  <TableHead>Plan</TableHead>
                                  <TableHead className="text-right">
                                    Paid
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {coupon.drivers.map((driver) => (
                                  <TableRow key={driver.applicationNumber}>
                                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                      {formatDate(driver.createdAt)}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap font-mono text-xs">
                                      {driver.applicationNumber}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                      {driver.name}
                                    </TableCell>
                                    <TableCell className="whitespace-nowrap">
                                      +91 {driver.phone}
                                    </TableCell>
                                    <TableCell>{driver.planName}</TableCell>
                                    <TableCell className="whitespace-nowrap text-right">
                                      {formatRupees(driver.totalAmount)}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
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
