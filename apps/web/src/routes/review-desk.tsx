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
  const [pricing, set] = useState(
    access.length === 1 && access.includes("pricing"),
  );
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-800 p-5 text-primary-foreground">
        <div>
          <h1 className="text-xl font-bold">Wahano · Review desk</h1>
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
      {access.includes("pricing") && access.length > 1 && (
        <Button variant="outline" onClick={() => set(!pricing)}>
          {pricing ? "Review operations" : "Plans and pricing"}
        </Button>
      )}
      {pricing && access.includes("pricing") ? <ReviewPrices /> : <Reviews />}
    </main>
  );
}
