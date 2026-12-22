import { createFileRoute } from "@tanstack/react-router";
import { DriverLayout } from "@/features/driver/DriverLayout";
import { Subscriptions } from "@/services/wahano/review-rating/Subscriptions";

export const Route = createFileRoute("/driver/subscriptions")({
  component: () => (
    <DriverLayout>
      <Subscriptions />
    </DriverLayout>
  ),
});
