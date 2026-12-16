import { createFileRoute } from "@tanstack/react-router";
import { PartnerReport } from "@/features/admin/components/PartnerReport";
export const Route = createFileRoute("/admin/partner-commissions")({
  component: () => <PartnerReport />,
});
