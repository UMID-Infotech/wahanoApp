// wahano-insurance/src/routes/index.tsx
//
// wahano-insurance has no ride-booking home page, so "/" sends visitors to the insurance page.
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/wahano-safar-suraksha", replace: true });
  },
});
