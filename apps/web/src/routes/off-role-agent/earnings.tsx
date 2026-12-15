//
// /off-role-agent/earnings — "Earnings" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEarningsContent } from "@/features/agent/components/AgentEarningsContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.OFF_ROLE_AGENT}>
      <AgentEarningsContent />
    </AgentLayout>
  );
}
