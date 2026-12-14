// src/components/driver/RenewButton.tsx
//
// "Renew" button: opens the plan's "Get insured" page again so the driver can buy it for another
// period. Used on the driver dashboard and on the Plans page.
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import type { DriverPlan } from "@/services/driverService";

export function RenewButton({
  plan,
  className,
}: {
  plan: DriverPlan;
  className?: string;
}) {
  return (
    <Button asChild size="sm" className={className}>
      <Link to="/$slug/apply" params={{ slug: plan.planSlug }}>
        Renew
      </Link>
    </Button>
  );
}
