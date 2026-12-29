import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/review-plans")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/services", replace: true });
  },
});
