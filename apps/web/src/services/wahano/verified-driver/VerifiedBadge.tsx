import { BadgeCheck } from "lucide-react";
export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-info-50 px-2 py-0.5 align-middle text-xs font-semibold text-info-700">
      <BadgeCheck
        className="size-4 fill-info-600 text-info-50"
        aria-hidden="true"
      />
      Verified
    </span>
  );
}
