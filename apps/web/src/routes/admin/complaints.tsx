import { createFileRoute } from "@tanstack/react-router";
import { Complaints } from "@/features/admin/components/Complaints";
export const Route = createFileRoute("/admin/complaints")({
  component: Complaints,
});
