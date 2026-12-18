import { createFileRoute, Navigate } from "@tanstack/react-router";
export const Route = createFileRoute("/wahano-safar-suraksha/agent-login")({
  component: () => <Navigate to="/wahano/login" replace />,
});
