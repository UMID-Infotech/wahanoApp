// wahano-insurance/src/routes/driver.dashboard.tsx
import { createFileRoute } from "@tanstack/react-router";

import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { DriverDashboardContent } from "@/components/driver/DriverDashboardContent";
import { DriverLayout } from "@/layouts/DriverLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/driver/dashboard")({
  component: DriverDashboard,
  head: () => ({
    meta: [
      { title: "Driver Dashboard | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function DriverDashboard() {
  return (
    <PrivateRoute allowedRoles={[ROLES.DRIVER]}>
      <DriverLayout>
        <DriverDashboardContent />
      </DriverLayout>
    </PrivateRoute>
  );
}
