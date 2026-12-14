// wahano-insurance/src/routes/off-role-agent.enquiries.tsx
//
// /off-role-agent/enquiries — "Enquiry" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEnquiriesContent } from "@/components/agent/AgentEnquiriesContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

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
    <PrivateRoute allowedRoles={[ROLES.OFF_ROLE_AGENT]}>
      <AgentLayout>
        <AgentEnquiriesContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
