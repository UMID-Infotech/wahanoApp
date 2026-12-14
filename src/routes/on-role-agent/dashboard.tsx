import { createFileRoute } from "@tanstack/react-router";

import { AgentDashboardContent } from "@/features/agent/components/AgentDashboardContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

export const Route = createFileRoute("/on-role-agent/dashboard")({
  component: OnRoleAgentDashboard,
  head: () => ({
    meta: [
      { title: "On-Role Agent Dashboard | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OnRoleAgentDashboard() {
  return (
    <AgentLayout role={ROLES.ON_ROLE_AGENT}>
      <AgentDashboardContent />
    </AgentLayout>
  );
}
