//
// /driver/plans — "Plans" tab of the driver panel: all the plans the driver purchased.
import { createFileRoute } from "@tanstack/react-router";

import { DriverPlansContent } from "@/features/driver/components/DriverPlansContent";
import { DriverLayout } from "@/features/driver/DriverLayout";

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
    <DriverLayout>
      <DriverPlansContent />
    </DriverLayout>
  );
}
