import { createFileRoute } from "@tanstack/react-router";

import { AgentDashboardContent } from "@/features/agent/components/AgentDashboardContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

export const Route = createFileRoute("/off-role-agent/dashboard")({
  component: OffRoleAgentDashboard,
  head: () => ({
    meta: [
      { title: "Off-Role Agent Dashboard | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OffRoleAgentDashboard() {
  return (
    <AgentLayout role={ROLES.OFF_ROLE_AGENT}>
      <AgentDashboardContent />
    </AgentLayout>
  );
}
