//
// /off-role-agent/enquiries — "Enquiry" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEnquiriesContent } from "@/features/agent/components/AgentEnquiriesContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

export const Route = createFileRoute("/off-role-agent/enquiries")({
  component: OffRoleAgentEnquiries,
  head: () => ({
    meta: [
      { title: "Enquiry | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OffRoleAgentEnquiries() {
  return (
    <AgentLayout role={ROLES.OFF_ROLE_AGENT}>
      <AgentEnquiriesContent />
    </AgentLayout>
  );
}
