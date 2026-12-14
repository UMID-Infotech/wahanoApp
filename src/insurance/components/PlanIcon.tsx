// wahano-insurance/src/insurance/components/PlanIcon.tsx
//
// Icon used for a plan highlight. The `type` value is saved with each highlight
// in the database (shield | medical | disability | family).
import { HeartPulse, ShieldCheck, UsersRound, WalletCards } from "lucide-react";

export function PlanIcon({
  type,
  className = "h-4 w-4",
}: {
  type: string;
  className?: string;
}) {
  switch (type) {
    case "medical":
      return <HeartPulse className={className} />;

    case "family":
      return <UsersRound className={className} />;

    case "disability":
      return <WalletCards className={className} />;

    default:
      return <ShieldCheck className={className} />;
  }
}
