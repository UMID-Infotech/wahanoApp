// wahano-insurance/src/routes/off-role-agent.accounts.tsx
//
// /off-role-agent/accounts — "Accounts" tab of the Off-Role agent panel (bank / UPI accounts).
import { createFileRoute } from "@tanstack/react-router";

import { AgentAccountsContent } from "@/components/agent/AgentAccountsContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/off-role-agent/accounts")({
  component: OffRoleAgentAccounts,
  head: () => ({
    meta: [
      { title: "Accounts | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OffRoleAgentAccounts() {
  return (
    <PrivateRoute allowedRoles={[ROLES.OFF_ROLE_AGENT]}>
      <AgentLayout>
        <AgentAccountsContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
