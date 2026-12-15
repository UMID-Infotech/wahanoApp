//
// /on-role-agent/accounts — "Accounts" tab of the On-Role agent panel (bank / UPI accounts).
import { createFileRoute } from "@tanstack/react-router";

import { AgentAccountsContent } from "@/features/agent/components/AgentAccountsContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.ON_ROLE_AGENT}>
      <AgentAccountsContent />
    </AgentLayout>
  );
}
