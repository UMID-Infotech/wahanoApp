// wahano-insurance/src/routes/driver.plans.tsx
//
// /driver/plans — "Plans" tab of the driver panel: all the plans the driver purchased.
import { createFileRoute } from "@tanstack/react-router";

import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { DriverPlansContent } from "@/components/driver/DriverPlansContent";
import { DriverLayout } from "@/layouts/DriverLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/driver/plans")({
  component: DriverPlans,
  head: () => ({
    meta: [
      { title: "Plans | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function DriverPlans() {
  return (
    <PrivateRoute allowedRoles={[ROLES.DRIVER]}>
      <DriverLayout>
        <DriverPlansContent />
      </DriverLayout>
    </PrivateRoute>
  );
}
