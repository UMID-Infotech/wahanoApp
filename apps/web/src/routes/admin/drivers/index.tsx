import {
  PagedList,
  AdminSearch,
} from "@/features/admin/components/AdminControls";
import { useSalesPeriod } from "@/features/admin/salesPeriod";
import { PeriodPicker } from "@/features/admin/components/PeriodPicker";
import { includesDay } from "@/features/admin/period";
//
// /admin/drivers — every driver registered through "Buy Plan", with the coupon code
// that was used ("-" when no coupon was used). The last column ("Upload/View") lets the admin
// upload / re-upload / view a document for each entry; the driver sees it under "View Doc".
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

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
  getDriverRegistrations,
  type DriverRegistration,
  type DriverRegistrationsData,
} from "@/shared/api/driverRegistrationService";

export const Route = createFileRoute("/admin/drivers/")({
  component: AdminDriversPage,
});

const STATUS_BADGE_CLASS: Record<DriverRegistration["status"], string> = {
  pending: "border-warning-300 bg-warning-50 text-warning-800",
  confirmed: "border-success-300 bg-success-50 text-success-800",
  cancelled: "border-danger-300 bg-danger-50 text-danger-800",
};

const formatRupees = (amount: number | null | undefined): string =>
  `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminDriversPage() {
  const [data, setData] = useState<DriverRegistrationsData | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getDriverRegistrations()
      .then((result) => active && setData(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load drivers.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  const { period, setPeriod } = useSalesPeriod();
  const [query, setQuery] = useState("");
  const registrations = (data?.registrations ?? []).filter(
    (r) =>
      includesDay(r.createdAt, period) &&
      [
        r.applicationNumber,
        r.name,
        r.email,
        r.phone,
        r.planName,
        r.couponCode,
        r.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Purchases</h1>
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
            Safar Suraksha applications{" "}
            {!isLoading && data && (
              <span className="font-normal text-muted-foreground">
                ({registrations.length}) ·{" "}
                {registrations.filter((r) => r.couponCode).length} with coupon
              </span>
            )}
          </CardTitle>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <div className="w-full sm:max-w-xs">
              <AdminSearch
                value={query}
                onChange={setQuery}
                placeholder="Search driver, plan or application"
              />
            </div>
            <PeriodPicker value={period} onChange={setPeriod} />
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : registrations.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No applications match this period and search.
              </p>
            </div>
          ) : (
            <PagedList
              rows={registrations}
              key={JSON.stringify([query, period])}
              empty="No applications found"
            >
              {(rows, offset) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Registered</TableHead>
                      <TableHead>Application</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Contact number</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Coupon code</TableHead>
                      <TableHead className="text-right">Discount</TableHead>
                      <TableHead className="text-right">Order total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Upload/View</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {rows.map((driver, index) => (
                      <TableRow key={driver._id}>
                        <TableCell className="text-muted-foreground">
                          {offset + index + 1}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                          {formatDate(driver.createdAt)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-mono text-xs">
                          {driver.applicationNumber}
                        </TableCell>

                        <TableCell className="min-w-36 font-medium">
                          {driver.name}
                        </TableCell>

                        <TableCell>
                          <a
                            href={`mailto:${driver.email}`}
                            className="text-sm underline-offset-4 hover:underline"
                          >
                            {driver.email}
                          </a>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <a
                            href={`tel:+91${driver.phone}`}
                            className="text-sm underline-offset-4 hover:underline"
                          >
                            +91 {driver.phone}
                          </a>
                        </TableCell>

                        <TableCell className="min-w-36">
                          {driver.planName}
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-mono font-semibold">
                          {driver.couponCode ?? "-"}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right">
                          {driver.couponCode
                            ? formatRupees(driver.discountAmount)
                            : "-"}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right font-semibold">
                          {formatRupees(driver.totalAmount)}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`capitalize ${STATUS_BADGE_CLASS[driver.status]}`}
                          >
                            {driver.status}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                            {driver.document ? (
                              <>
                                <Button asChild size="sm" variant="outline">
                                  <Link
                                    to="/admin/drivers/$id/upload"
                                    params={{ id: driver._id }}
                                  >
                                    Re-upload
                                  </Link>
                                </Button>

                                <Button asChild size="sm">
                                  <Link
                                    to="/admin/drivers/$id/view"
                                    params={{ id: driver._id }}
                                  >
                                    View
                                  </Link>
                                </Button>
                              </>
                            ) : (
                              <Button asChild size="sm">
                                <Link
                                  to="/admin/drivers/$id/upload"
                                  params={{ id: driver._id }}
                                >
                                  Upload Document
                                </Link>
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </PagedList>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
