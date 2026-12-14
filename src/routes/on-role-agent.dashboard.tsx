// wahano-insurance/src/routes/on-role-agent.dashboard.tsx
import { createFileRoute } from "@tanstack/react-router";

import { AgentDashboardContent } from "@/components/agent/AgentDashboardContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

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
    <PrivateRoute allowedRoles={[ROLES.ON_ROLE_AGENT]}>
      <AgentLayout>
        <AgentDashboardContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
