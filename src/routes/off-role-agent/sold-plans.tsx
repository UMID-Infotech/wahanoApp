//
// /off-role-agent/sold-plans — "Sold Plans" tab of the Off-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentSoldPlansContent } from "@/features/agent/components/AgentSoldPlansContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.OFF_ROLE_AGENT}>
      <AgentSoldPlansContent />
    </AgentLayout>
  );
}
