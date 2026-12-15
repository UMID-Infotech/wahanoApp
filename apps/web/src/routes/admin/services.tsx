import { createFileRoute } from "@tanstack/react-router";
import { ServiceManager } from "@/features/admin/components/ServiceManager";

export const Route = createFileRoute("/admin/services")({
  component: ServiceManager,
});
