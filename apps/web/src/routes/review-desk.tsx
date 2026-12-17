import { Business } from "@/features/admin/components/Business";
import { Complaints } from "@/features/admin/components/Complaints";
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
  const tabs = [
    ...(access.includes("dashboard") ? ["Dashboard"] : []),
    ...(hasReviews ? ["Review operations"] : []),
    ...(access.includes("pricing") ? ["Plans and pricing"] : []),
    ...(access.includes("finance") ? ["Finance"] : []),
    ...(access.includes("complaints") ? ["Complaints"] : []),
  ];
  const [selected, select] = useState("");
  const tab = tabs.includes(selected) ? selected : tabs[0];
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
      <nav className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t}
            variant={t === tab ? "default" : "outline"}
            onClick={() => select(t)}
          >
            {t}
          </Button>
        ))}
      </nav>
      {tab === "Dashboard" ? (
        <Business />
      ) : tab === "Complaints" ? (
        <Complaints />
      ) : tab === "Finance" ? (
        <Payments />
      ) : tab === "Plans and pricing" ? (
        <ReviewPrices />
      ) : tab ? (
        <Reviews />
      ) : (
        <p>No sections assigned.</p>
      )}
    </main>
  );
}
