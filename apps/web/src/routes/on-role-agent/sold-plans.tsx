//
// /on-role-agent/sold-plans — "Sold Plans" tab of the On-Role agent panel.
import { createFileRoute } from "@tanstack/react-router";

import { AgentSoldPlansContent } from "@/features/agent/components/AgentSoldPlansContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.ON_ROLE_AGENT}>
      <AgentSoldPlansContent />
    </AgentLayout>
  );
}
