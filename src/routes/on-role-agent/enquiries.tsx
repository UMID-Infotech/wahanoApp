//
// /on-role-agent/enquiries — "Enquiry" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEnquiriesContent } from "@/features/agent/components/AgentEnquiriesContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

export const Route = createFileRoute("/on-role-agent/enquiries")({
  component: OnRoleAgentEnquiries,
  head: () => ({
    meta: [
      { title: "Enquiry | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OnRoleAgentEnquiries() {
  return (
    <AgentLayout role={ROLES.ON_ROLE_AGENT}>
      <AgentEnquiriesContent />
    </AgentLayout>
  );
}
