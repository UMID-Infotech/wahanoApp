import { createFileRoute } from "@tanstack/react-router";
import { PartnerReport } from "@/features/admin/components/PartnerReport";
export const Route = createFileRoute("/admin/partners/$id")({
  component: Page,
});
function Page() {
  return <PartnerReport id={Route.useParams().id} />;
}
