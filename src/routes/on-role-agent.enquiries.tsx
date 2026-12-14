// wahano-insurance/src/routes/on-role-agent.enquiries.tsx
//
// /on-role-agent/enquiries — "Enquiry" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEnquiriesContent } from "@/components/agent/AgentEnquiriesContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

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
    <PrivateRoute allowedRoles={[ROLES.ON_ROLE_AGENT]}>
      <AgentLayout>
        <AgentEnquiriesContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
