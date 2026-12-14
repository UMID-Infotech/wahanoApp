// wahano-insurance/src/routes/admin.coupons.$id.edit.tsx
//
// /admin/coupons/:id/edit — same form as "Add Coupon", pre-filled with the values of the coupon
// that was clicked in the table. `:id` is the coupon's MongoDB _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { CouponForm } from "@/components/admin/CouponForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCouponById,
  updateCoupon,
  type AdminCoupon,
} from "@/services/couponService";

export const Route = createFileRoute("/admin/coupons/$id/edit")({
  component: EditCouponPage,
});

function EditCouponPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState<AdminCoupon | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getCouponById(id)
      .then((data) => {
        if (!cancelled) setCoupon(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the coupon.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/coupons">
            <ArrowLeft />
            Back to Coupons
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Coupon</h1>
          <p className="mt-1 text-muted-foreground">
            Update the coupon. Orders that already used it keep the amount
            recorded at the time; a new amount only applies to future orders.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-24 w-full bg-muted" />
          ))}
        </div>
      ) : loadError || !coupon ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>
            {loadError || "Coupon not found."}
          </AlertDescription>
        </Alert>
      ) : (
        <CouponForm
          key={coupon._id}
          mode="edit"
          initialCoupon={coupon}
          onSubmit={async (payload) => {
            await updateCoupon(coupon._id, payload);
            await navigate({ to: "/admin/coupons" });
          }}
        />
      )}
    </div>
  );
}
