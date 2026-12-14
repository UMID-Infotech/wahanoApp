// wahano-insurance/src/routes/on-role-agent.earnings.tsx
//
// /on-role-agent/earnings — "Earnings" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEarningsContent } from "@/components/agent/AgentEarningsContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/on-role-agent/earnings")({
  component: OnRoleAgentEarnings,
  head: () => ({
    meta: [
      { title: "Earnings | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OnRoleAgentEarnings() {
  return (
    <PrivateRoute allowedRoles={[ROLES.ON_ROLE_AGENT]}>
      <AgentLayout>
        <AgentEarningsContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
