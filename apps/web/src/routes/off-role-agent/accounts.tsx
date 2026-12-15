//
// /off-role-agent/accounts — "Accounts" tab of the Off-Role agent panel (bank / UPI accounts).
import { createFileRoute } from "@tanstack/react-router";

import { AgentAccountsContent } from "@/features/agent/components/AgentAccountsContent";
import { AgentLayout } from "@/features/agent/AgentLayout";
import { ROLES } from "@/shared/types/auth";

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
    <AgentLayout role={ROLES.OFF_ROLE_AGENT}>
      <AgentAccountsContent />
    </AgentLayout>
  );
}
