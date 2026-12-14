//
// /on-role-agent/earnings — "Earnings" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentEarningsContent } from "@/features/agent/components/AgentEarningsContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.ON_ROLE_AGENT}>
      <AgentEarningsContent />
    </AgentLayout>
  );
}
