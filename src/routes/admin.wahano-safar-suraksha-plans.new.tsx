// wahano-insurance/src/routes/admin.insurance-plans.new.tsx
//
// /admin/insurance-plans/new — form to add a new protection plan.
// The form itself lives in src/components/admin/InsurancePlanForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { InsurancePlanForm } from "@/components/admin/InsurancePlanForm";
import { Button } from "@/components/ui/button";
import { createInsurancePlan } from "@/services/insurancePlanService";

export const Route = createFileRoute("/admin/wahano-safar-suraksha-plans/new")({
  component: AddInsurancePlanPage,
});

function AddInsurancePlanPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/wahano-safar-suraksha-plans">
            <ArrowLeft />
            Back to plans
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Add Wahano Safar Suraksha Plan
          </h1>
          <p className="mt-1 text-muted-foreground">
            The new plan appears in the Plans section of the Wahano Safar
            Suraksha page, and “Explore More” opens its detail page.
          </p>
        </div>
      </div>

      <InsurancePlanForm
        mode="create"
        onSubmit={async (payload, cardFile, heroFile) => {
          if (!cardFile) throw new Error("Please choose a card image.");

          await createInsurancePlan(payload, cardFile, heroFile);
          await navigate({ to: "/admin/wahano-safar-suraksha-plans" });
        }}
      />
    </div>
  );
}
