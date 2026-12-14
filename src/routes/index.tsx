//
// wahano-safar-suraksha has no ride-booking home page, so "/" sends visitors to the Safar Suraksha page.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/wahano-safar-suraksha", replace: true });
  },
});
