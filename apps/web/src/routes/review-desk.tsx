import { Payments } from "@/features/admin/components/Payments";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { PrivateRoute } from "@/shared/components/auth/PrivateRoute";
import { Button } from "@/shared/components/ui/button";
import { Reviews } from "@/features/admin/components/Reviews";
import { ReviewPrices } from "@/features/admin/components/ReviewPrices";
export const Route = createFileRoute("/review-desk")({
  component: () => (
    <PrivateRoute allowedRoles={["sub_admin"]}>
      <Desk />
    </PrivateRoute>
  ),
});
function Desk() {
  const { user, logout } = useAuth();
  const cache = useQueryClient();
  const access = user?.reviewPermissions ?? [];
  const hasReviews = access.some((k) =>
    ["reviews", "subscriptions", "rides", "trials"].includes(k),
  );
  const [finance, show] = useState(access.includes("finance") && !hasReviews);
  const [pricing, set] = useState(!hasReviews && access.includes("pricing"));
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-800 p-5 text-primary-foreground">
        <div>
          <h1 className="text-xl font-bold">Wahano · Staff desk</h1>
          <p>{user?.name} · Sub-Admin</p>
        </div>
        <Button
          variant="secondary"
          onClick={async () => {
            await logout();
            cache.clear();
          }}
        >
          Sign out
        </Button>
      </header>
      {access.includes("finance") && (
        <Button variant="outline" onClick={() => show(true)}>
          Finance
        </Button>
      )}
      {access.includes("finance") && hasReviews && (
        <Button
          variant="outline"
          onClick={() => {
            show(false);
            set(false);
          }}
        >
          Review operations
        </Button>
      )}
      {access.includes("pricing") && access.includes("finance") && (
        <Button
          variant="outline"
          onClick={() => {
            show(false);
            set(true);
          }}
        >
          Plans and pricing
        </Button>
      )}
      {!access.includes("finance") &&
        access.includes("pricing") &&
        access.length > 1 && (
          <Button variant="outline" onClick={() => set(!pricing)}>
            {pricing ? "Review operations" : "Plans and pricing"}
          </Button>
        )}
      {finance && access.includes("finance") ? (
        <Payments />
      ) : pricing && access.includes("pricing") ? (
        <ReviewPrices />
      ) : (
        <Reviews />
      )}
    </main>
  );
}
