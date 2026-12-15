import { createFileRoute } from "@tanstack/react-router";

import { DriverDashboardContent } from "@/features/driver/components/DriverDashboardContent";
import { DriverLayout } from "@/features/driver/DriverLayout";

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
    <DriverLayout>
      <DriverDashboardContent />
    </DriverLayout>
  );
}
