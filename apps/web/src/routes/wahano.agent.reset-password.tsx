import { createFileRoute } from "@tanstack/react-router";
import { RecoveryForm } from "@/shared/components/auth/RecoveryForm";
export const Route = createFileRoute("/wahano/agent/reset-password")({
  component: () => <RecoveryForm portal="agent" mode="reset" />,
});
