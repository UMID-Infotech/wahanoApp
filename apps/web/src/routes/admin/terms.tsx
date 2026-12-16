import { createFileRoute } from "@tanstack/react-router";
import { WebsiteEditor } from "@/features/admin/components/WebsiteEditor";
export const Route = createFileRoute("/admin/terms")({
  component: () => <WebsiteEditor page="terms" />,
});
