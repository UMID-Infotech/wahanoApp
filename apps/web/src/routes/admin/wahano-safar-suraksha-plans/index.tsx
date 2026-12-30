import { getServices, type Service } from "@/shared/api/serviceMaster";
import { useScope } from "@/features/admin/scope";
//
// /admin/safar-suraksha/plans — table of all protection plans with an "Add Service Content" button above it,
// a status toggle (Active / Inactive), a Delete button (with confirmation) and an Edit button
// (opens /admin/safar-suraksha/plans/:id/edit) per plan.
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  CircleAlert,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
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
  deleteSafarSurakshaPlan,
  getAdminSafarSurakshaPlans,
  updateSafarSurakshaPlanStatus,
  type SafarSurakshaPlan,
} from "@/shared/api/safarSurakshaPlanService";

export const Route = createFileRoute("/admin/wahano-safar-suraksha-plans/")({
  component: AdminSafarSurakshaPlansPage,
});

function AdminSafarSurakshaPlansPage() {
  const scope = useScope();
  const [allPlans, setPlans] = useState<SafarSurakshaPlan[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const master = (plan: SafarSurakshaPlan) =>
    services.find((s) =>
      plan.serviceId
        ? s._id === plan.serviceId
        : s.code === (plan.serviceCode ?? "SAFAR_SURAKSHA"),
    );
  const plans = allPlans.filter(
    (plan) =>
      !scope.id ||
      (plan.serviceId
        ? plan.serviceId === scope.id
        : scope.code === (plan.serviceCode ?? "SAFAR_SURAKSHA")),
  );
  const canAddContent = services.some(
    (s) =>
      !allPlans.some((p) =>
        p.serviceId
          ? p.serviceId === s._id || p.serviceCode === s.code
          : (p.serviceCode ?? "SAFAR_SURAKSHA") === s.code,
      ),
  );
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // _id of the plan whose status is being changed
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);

  // Plan waiting for the admin's confirmation (null = dialog closed)
  const [planToDelete, setPlanToDelete] = useState<SafarSurakshaPlan | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPlans = useCallback(async () => {
    try {
      const [plans, rows] = await Promise.all([
        getAdminSafarSurakshaPlans(),
        getServices(true),
      ]);
      setPlans(plans);
      setServices(rows);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load plans.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const handleToggleStatus = async (plan: SafarSurakshaPlan) => {
    setStatusUpdatingId(plan._id);

    try {
      const updated = await updateSafarSurakshaPlanStatus(
        plan._id,
        plan.status === "active" ? "inactive" : "active",
      );

      setPlans((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!planToDelete) return;

    setIsDeleting(true);

    try {
      await deleteSafarSurakshaPlan(planToDelete._id);
      setPlans((current) =>
        current.filter((plan) => plan._id !== planToDelete._id),
      );
      setError("");
      setPlanToDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete plan.");
      setPlanToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Plans &amp; Services
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage website and mobile content for existing services.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>
            Service content{" "}
            {!isLoading && (
              <span className="font-normal text-muted-foreground">
                ({plans.length})
              </span>
            )}
          </CardTitle>

          {!isLoading && canAddContent && (
            <Button asChild>
              <Link to="/admin/wahano-safar-suraksha-plans/new">
                <Plus />
                Add Service Content
              </Link>
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-16 w-full bg-muted" />
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                {canAddContent
                  ? "No content here yet. Add content for an existing service."
                  : "No service content available. Create a service in Manage Services first."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Image</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Final selling price</TableHead>
                  <TableHead>Highlights / Benefits</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-80 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {plans.map((plan) => (
                  <TableRow key={plan._id}>
                    <TableCell>
                      <img
                        src={plan.image.card}
                        alt=""
                        loading="lazy"
                        className="aspect-[4/3] w-24 rounded-md border object-cover"
                      />
                    </TableCell>

                    <TableCell className="min-w-56">
                      <p className="font-medium">
                        {master(plan)?.name ?? plan.name.en}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {plan.name.hinglish}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        /{plan.slug}
                      </p>
                    </TableCell>

                    <TableCell>
                      {plan.provider.name}
                      <p className="text-xs text-muted-foreground">
                        {(plan.serviceCode ?? "SAFAR_SURAKSHA") ===
                        "SAFAR_SURAKSHA"
                          ? plan.providerPlanId
                            ? "Lawyered #" + plan.providerPlanId
                            : "Set Lawyered Plan ID"
                          : plan.serviceCode}
                      </p>
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <span className="font-medium">
                        {master(plan)?.pricePaise == null ||
                        master(plan)?.gstPercent == null
                          ? "Not configured"
                          : "₹" +
                            (
                              (master(plan)!.pricePaise! +
                                Math.round(
                                  (master(plan)!.pricePaise! *
                                    master(plan)!.gstPercent!) /
                                    100,
                                )) /
                              100
                            ).toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {master(plan)?.validityDays
                          ? " · " + master(plan)!.validityDays + " days"
                          : ""}
                      </span>
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {plan.highlights.length} highlights ·{" "}
                      {plan.benefits.length} benefits
                    </TableCell>

                    <TableCell className="space-y-1.5">
                      <Badge
                        variant="outline"
                        className={
                          plan.status === "active"
                            ? "border-success-300 bg-success-50 text-success-800"
                            : "border-copy-300 bg-copy-50 text-copy-700"
                        }
                      >
                        {plan.status === "active" ? "Active" : "Inactive"}
                      </Badge>

                      {plan.featured && (
                        <Badge variant="secondary" className="ml-1.5">
                          Featured
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        {plan.status === "active" &&
                          (!plan.serviceCode ||
                            plan.serviceCode === "SAFAR_SURAKSHA") && (
                            <Button asChild variant="ghost" size="sm">
                              <a
                                href={`/${plan.slug}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                View
                                <ExternalLink />
                              </a>
                            </Button>
                          )}

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleStatus(plan)}
                          disabled={statusUpdatingId === plan._id}
                        >
                          {plan.status === "active" ? <EyeOff /> : <Eye />}
                          {plan.status === "active" ? "Deactivate" : "Activate"}
                        </Button>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setPlanToDelete(plan)}
                        >
                          <Trash2 />
                          Delete
                        </Button>

                        {/* Edit: opens the pre-filled edit form for this plan */}
                        <Button asChild variant="outline" size="sm">
                          <Link
                            to="/admin/wahano-safar-suraksha-plans/$id/edit"
                            params={{ id: plan._id }}
                          >
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation */}
      <AlertDialog
        open={planToDelete !== null}
        onOpenChange={(open) => !open && !isDeleting && setPlanToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this plan?</AlertDialogTitle>
            <AlertDialogDescription>
              “{planToDelete?.name.en}” will be permanently removed from the
              plan list, and any images uploaded for it will be deleted from
              ImageKit. This action cannot be undone. To hide a plan without
              deleting it, use Deactivate instead.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            {/* Plain Button (not AlertDialogAction) so the dialog stays open while the request runs */}
            <Button
              variant="destructive"
              className="text-paper"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
