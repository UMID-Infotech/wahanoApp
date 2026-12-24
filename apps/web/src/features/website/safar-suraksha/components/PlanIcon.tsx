import { useState, type ReactNode } from "react";
import { HeartPulse, ShieldCheck, UsersRound, WalletCards } from "lucide-react";

export function CustomPlanIcon({
  url,
  children,
  className = "inline-block size-5 shrink-0 align-middle",
}: {
  url?: string;
  children: ReactNode;
  className?: string;
}) {
  const [failed, mark] = useState("");
  if (!url || !/^https:\/\//i.test(url) || url === failed)
    return <>{children}</>;
  return (
    <img
      key={url}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      src={url}
      className={className + " object-contain"}
      onError={() => mark(url)}
    />
  );
}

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
      return (
        <CustomPlanIcon url={type} className={className}>
          <ShieldCheck className={className} />
        </CustomPlanIcon>
      );
  }
}
