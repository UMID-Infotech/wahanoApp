// wahano-insurance/src/routes/off-role-agent.sold-plans.tsx
//
// /off-role-agent/sold-plans — "Sold Plans" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentSoldPlansContent } from "@/components/agent/AgentSoldPlansContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/off-role-agent/sold-plans")({
  component: OffRoleAgentSoldPlans,
  head: () => ({
    meta: [
      { title: "Sold Plans | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OffRoleAgentSoldPlans() {
  return (
    <PrivateRoute allowedRoles={[ROLES.OFF_ROLE_AGENT]}>
      <AgentLayout>
        <AgentSoldPlansContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
