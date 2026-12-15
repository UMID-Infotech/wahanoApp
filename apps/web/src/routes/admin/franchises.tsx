import { createFileRoute } from "@tanstack/react-router";
import { PartnerDirectory } from "@/features/admin/components/PartnerDirectory";
export const Route = createFileRoute("/admin/franchises")({
  component: () => <PartnerDirectory role="off_role_agent" />,
});
