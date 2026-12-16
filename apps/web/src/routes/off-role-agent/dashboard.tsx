import { createFileRoute } from "@tanstack/react-router";

import { AgentDashboardContent } from "@/features/agent/components/AgentDashboardContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES, ROLE_LABELS } from "@/shared/types/auth";

export const Route = createFileRoute("/off-role-agent/dashboard")({
  component: OffRoleAgentDashboard,
  head: () => ({
    meta: [
      {
        title: `${ROLE_LABELS.off_role_agent} Dashboard | Wahano Safar Suraksha`,
      },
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
