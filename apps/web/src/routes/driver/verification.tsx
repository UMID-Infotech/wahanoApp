import { createFileRoute } from "@tanstack/react-router";
import { DriverLayout } from "@/features/driver/DriverLayout";
import { Verification } from "@/services/wahano/verified-driver/Verification";

export const Route = createFileRoute("/driver/verification")({
  component: () => (
    <DriverLayout>
      <Verification />
    </DriverLayout>
  ),
});
