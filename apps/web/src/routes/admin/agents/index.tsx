import { createFileRoute } from "@tanstack/react-router";
import { PartnerDirectory } from "@/features/admin/components/PartnerDirectory";
export const Route = createFileRoute("/admin/agents/")({
  component: () => <PartnerDirectory role="on_role_agent" />,
});
