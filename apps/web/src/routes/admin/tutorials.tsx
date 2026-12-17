import { createFileRoute } from "@tanstack/react-router";
import { Tutorials } from "@/features/admin/Tutorials";
export const Route = createFileRoute("/admin/tutorials")({
  component: Tutorials,
});
