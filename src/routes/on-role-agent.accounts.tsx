// wahano-insurance/src/routes/on-role-agent.accounts.tsx
//
// /on-role-agent/accounts — "Accounts" tab of the On-Role agent panel (bank / UPI accounts).
import { createFileRoute } from "@tanstack/react-router";

import { AgentAccountsContent } from "@/components/agent/AgentAccountsContent";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AgentLayout } from "@/layouts/AgentLayout";
import { ROLES } from "@/types/auth";

export const Route = createFileRoute("/on-role-agent/accounts")({
  component: OnRoleAgentAccounts,
  head: () => ({
    meta: [
      { title: "Accounts | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function OnRoleAgentAccounts() {
  return (
    <PrivateRoute allowedRoles={[ROLES.ON_ROLE_AGENT]}>
      <AgentLayout>
        <AgentAccountsContent />
      </AgentLayout>
    </PrivateRoute>
  );
}
