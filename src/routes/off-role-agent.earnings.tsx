// wahano-insurance/src/routes/off-role-agent.earnings.tsx
//
// /off-role-agent/earnings — "Earnings" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEarningsContent } from "@/components/agent/AgentEarningsContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/off-role-agent/earnings")({
  component: OffRoleAgentEarnings,
  head: () => ({
    meta: [
      { title: "Earnings | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OffRoleAgentEarnings() {
  return (
    <PrivateRoute allowedRoles={[ROLES.OFF_ROLE_AGENT]}>
      <AgentLayout>
        <AgentEarningsContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
