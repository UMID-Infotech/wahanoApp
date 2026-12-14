// wahano-insurance/src/routes/on-role-agent.sold-plans.tsx
//
// /on-role-agent/sold-plans — "Sold Plans" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentSoldPlansContent } from "@/components/agent/AgentSoldPlansContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/on-role-agent/sold-plans")({
  component: OnRoleAgentSoldPlans,
  head: () => ({
    meta: [
      { title: "Sold Plans | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OnRoleAgentSoldPlans() {
  return (
    <PrivateRoute allowedRoles={[ROLES.ON_ROLE_AGENT]}>
      <AgentLayout>
        <AgentSoldPlansContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
