//
// /admin/enquiries — "Enquiry" tab of the admin panel: leads from the Contact form on /wahano-safar-suraksha,
// with the full call history (who called, which role, status and remark) of every lead.
// Filters: status + "Called by" (admin / on-role agent / off-role agent). Row buttons: Follow up, Call, WhatsApp.
import { createFileRoute } from "@tanstack/react-router";

import { EnquiriesContent } from "@/shared/components/enquiry/EnquiriesContent";
import {
  addAdminFollowUp,
  getAdminEnquiries,
} from "@/shared/api/enquiryService";

export const Route = createFileRoute("/admin/enquiries")({
  component: AdminEnquiriesPage,
});

function AdminEnquiriesPage() {
  return (
    <EnquiriesContent
      description="Leads from the Contact form on the Wahano Safar Suraksha page. Agents and admins can call a lead and save a follow-up; open History to see every call attempt."
      loadEnquiries={getAdminEnquiries}
      saveFollowUp={addAdminFollowUp}
      showHistory
      showCalledByFilter
    />
  );
}
