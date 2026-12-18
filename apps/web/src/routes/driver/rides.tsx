import { createFileRoute } from "@tanstack/react-router";
import { DriverLayout } from "@/features/driver/DriverLayout";
import { Rides } from "@/services/wahano/review-rating/Rides";

export const Route = createFileRoute("/driver/rides")({
  component: () => (
    <DriverLayout>
      <Rides />
    </DriverLayout>
  ),
});
