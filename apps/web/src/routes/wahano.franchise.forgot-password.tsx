import { createFileRoute } from "@tanstack/react-router";
import { RecoveryForm } from "@/shared/components/auth/RecoveryForm";
export const Route = createFileRoute("/wahano/franchise/forgot-password")({
  component: () => <RecoveryForm portal="franchise" mode="forgot" />,
});
