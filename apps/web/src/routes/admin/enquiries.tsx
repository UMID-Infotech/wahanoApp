import { createFileRoute } from "@tanstack/react-router";

import { EnquiriesContent } from "@/shared/components/enquiry/EnquiriesContent";
export const Route = createFileRoute("/admin/enquiries")({
  component: EnquiriesContent,
});
