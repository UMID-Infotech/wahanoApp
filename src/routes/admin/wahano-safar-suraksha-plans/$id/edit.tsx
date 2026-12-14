//
// /admin/safar-suraksha/plans/:id/edit — same form as "Add SafarSuraksha Plan", pre-filled with the
// values of the plan that was clicked in the table. `:id` is the plan's MongoDB _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { SafarSurakshaPlanForm } from "@/features/admin/components/SafarSurakshaPlanForm";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  getAdminSafarSurakshaPlanById,
  updateSafarSurakshaPlan,
  type SafarSurakshaPlan,
} from "@/shared/api/safarSurakshaPlanService";

export const Route = createFileRoute(
  "/admin/wahano-safar-suraksha-plans/$id/edit",
)({
  component: EditSafarSurakshaPlanPage,
});

function EditSafarSurakshaPlanPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState<SafarSurakshaPlan | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getAdminSafarSurakshaPlanById(id)
      .then((data) => {
        if (!cancelled) setPlan(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the plan.",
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
            Edit Wahano Safar Suraksha Plan
          </h1>
          <p className="mt-1 text-muted-foreground">
            Update the plan details. Changes appear on the Wahano Safar Suraksha
            page right after saving.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-40 w-full bg-muted" />
          ))}
        </div>
      ) : loadError || !plan ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{loadError || "Plan not found."}</AlertDescription>
        </Alert>
      ) : (
        <SafarSurakshaPlanForm
          key={plan._id}
          mode="edit"
          initialPlan={plan}
          onSubmit={async (payload, cardFile, heroFile) => {
            await updateSafarSurakshaPlan(
              plan._id,
              payload,
              cardFile,
              heroFile,
            );
            await navigate({ to: "/admin/wahano-safar-suraksha-plans" });
          }}
        />
      )}
    </div>
  );
}
