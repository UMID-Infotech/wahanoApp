import { createFileRoute } from "@tanstack/react-router";
import { RecoveryForm } from "@/shared/components/auth/RecoveryForm";
export const Route = createFileRoute("/forgot-password")({
  component: () => <RecoveryForm mode="forgot" />,
  head: () => ({
    meta: [
      { title: "Admin password recovery | WAHANO" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
});
