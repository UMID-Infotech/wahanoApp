import { createFileRoute } from "@tanstack/react-router";
import { PlansServices } from "@/features/admin/components/PlansServices";

export const Route = createFileRoute("/admin/plans-services")({
  component: PlansServices,
});
