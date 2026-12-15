//
// /admin/coupons — agent referral coupons. A driver who enters a coupon code on the
// "Buy Plan" checkout earns the coupon's amount for the agent it belongs to.
// The Action column switches a coupon Active / Inactive, or opens the Edit page
// (/admin/coupons/:id/edit).
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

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
  getCoupons,
  updateCouponStatus,
  type AdminCoupon,
  type CouponStatus,
} from "@/shared/api/couponService";
import { ROLE_LABELS } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/coupons/")({
  component: AdminCouponsPage,
});

const STATUS_OPTIONS: Array<{ value: CouponStatus; label: string }> = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const STATUS_BADGE_CLASS: Record<CouponStatus, string> = {
  active: "border-success-300 bg-success-50 text-success-800",
  inactive: "border-danger-300 bg-danger-50 text-danger-800",
};

const formatRupees = (amount: number | null | undefined): string =>
  `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Coupon whose status is being saved right now
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadCoupons = useCallback(async () => {
    try {
      setCoupons(await getCoupons());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load coupons.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  const handleStatusChange = async (
    coupon: AdminCoupon,
    status: CouponStatus,
  ) => {
    if (savingId || coupon.status === status) return;

    setSavingId(coupon._id);
    setError("");

    try {
      const updated = await updateCouponStatus(coupon._id, status);

      setCoupons((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Coupons</h1>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between gap-3">
            <CardTitle>
              All coupons{" "}
              {!isLoading && (
                <span className="font-normal text-muted-foreground">
                  ({coupons.length})
                </span>
              )}
            </CardTitle>

            <Button asChild>
              <Link to="/admin/coupons/new">
                <Plus />
                Add coupon
              </Link>
            </Button>
          </div>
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
                No coupons yet. Click “Add coupon” to create one.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Coupon code</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Amount per use</TableHead>
                  <TableHead className="text-right">Times used</TableHead>
                  <TableHead className="text-right">Total earned</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-64 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {coupons.map((coupon, index) => {
                  const isSaving = savingId === coupon._id;

                  return (
                    <TableRow key={coupon._id}>
                      <TableCell className="text-muted-foreground">
                        {index + 1}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(coupon.createdAt)}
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
                        {formatRupees(coupon.commissionAmount)}
                      </TableCell>

                      <TableCell className="text-right">
                        {coupon.uses}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-right font-semibold">
                        {formatRupees(coupon.totalEarned)}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`capitalize ${STATUS_BADGE_CLASS[coupon.status]}`}
                        >
                          {coupon.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <div
                            className="inline-flex gap-1"
                            role="group"
                            aria-label={`Update status for coupon ${coupon.code}`}
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <Button
                                key={option.value}
                                type="button"
                                size="sm"
                                variant={
                                  coupon.status === option.value
                                    ? "default"
                                    : "outline"
                                }
                                aria-pressed={coupon.status === option.value}
                                disabled={isSaving || savingId !== null}
                                onClick={() =>
                                  void handleStatusChange(coupon, option.value)
                                }
                              >
                                {option.label}
                              </Button>
                            ))}
                          </div>

                          {/* Edit: opens the pre-filled edit form for this coupon */}
                          <Button asChild size="sm" variant="outline">
                            <Link
                              to="/admin/coupons/$id/edit"
                              params={{ id: coupon._id }}
                            >
                              <Pencil />
                              Edit
                            </Link>
                          </Button>
                        </div>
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
