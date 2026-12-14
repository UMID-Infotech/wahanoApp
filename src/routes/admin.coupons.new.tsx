// wahano-insurance/src/routes/admin.coupons.new.tsx
//
// /admin/coupons/new — add a coupon. The form itself lives in
// src/components/admin/CouponForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { CouponForm } from "@/components/admin/CouponForm";
import { Button } from "@/components/ui/button";
import { createCoupon } from "@/services/couponService";

export const Route = createFileRoute("/admin/coupons/new")({
  component: AddCouponPage,
});

function AddCouponPage() {
  const navigate = useNavigate();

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
          <h1 className="text-3xl font-bold tracking-tight">Add Coupon</h1>
          <p className="mt-1 text-muted-foreground">
            Create an admin coupon, or a referral coupon for an agent. The
            amount is taken off the driver&apos;s total when they get insured.
          </p>
        </div>
      </div>

      <CouponForm
        mode="create"
        onSubmit={async (payload) => {
          await createCoupon(payload);
          await navigate({ to: "/admin/coupons" });
        }}
      />
    </div>
  );
}
