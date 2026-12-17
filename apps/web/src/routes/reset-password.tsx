import { createFileRoute } from "@tanstack/react-router";
import { RecoveryForm } from "@/shared/components/auth/RecoveryForm";
export const Route = createFileRoute("/reset-password")({
  component: () => <RecoveryForm mode="reset" />,
  head: () => ({
    meta: [
      { title: "Admin password recovery | WAHANO" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
});
