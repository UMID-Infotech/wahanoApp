// wahano-insurance/src/routes/off-role-agent.dashboard.tsx
import { createFileRoute } from "@tanstack/react-router";

import { AgentDashboardContent } from "@/components/agent/AgentDashboardContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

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
    <PrivateRoute allowedRoles={[ROLES.OFF_ROLE_AGENT]}>
      <AgentLayout>
        <AgentDashboardContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
