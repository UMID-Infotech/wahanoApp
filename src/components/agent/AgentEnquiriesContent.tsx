// src/components/agent/AgentEnquiriesContent.tsx
//
// "Enquiry" page body for on-role and off-role agents: leads from the Contact form on /wahano-safar-suraksha.
// Any agent can call a lead and save a follow-up (call status + remark). Agents only see the
// latest follow-up of each lead — the full history is visible to the admin only.
import { EnquiriesContent } from "@/components/enquiry/EnquiriesContent";
import { addAgentFollowUp, getAgentEnquiries } from "@/services/enquiryService";

export function AgentEnquiriesContent() {
  return (
    <EnquiriesContent
      description="Leads from the Contact form on the Wahano Safar Suraksha page. Call a lead, then save the call status and a remark. You see the latest update of each lead."
      loadEnquiries={getAgentEnquiries}
      saveFollowUp={addAgentFollowUp}
      showHistory={false}
    />
  );
}
