import type { DriverPlan } from "@/features/driver/api/driverService";

export function waiting(plan: DriverPlan) {
  return plan.activation === "pending" || plan.activation === "delayed" ||
    plan.activation === "scheduled" || plan.activation === "unknown";
}

export function Activation({ plan }: { plan: DriverPlan }) {
  if (plan.activation === "expired") return <span>Coverage expired</span>;
  if (waiting(plan))
    return <span role="status">
      {plan.activation === "scheduled" ? "Activation scheduled" :
       plan.activation === "delayed" ? "Activation delayed" :
       plan.activation === "unknown" ? "Activation unconfirmed" : "Activation pending"}.
      {" "}Do not pay again. <button type="button" className="underline"
        onClick={() => window.location.reload()}>Refresh status</button>
    </span>;
  const portal = import.meta.env["VITE_LAWYERED_LOGIN_URL"];
  if (plan.activation !== "confirmed" || !plan.isActive ||
      typeof portal !== "string" || !/^https:\/\/[a-z0-9.-]+(\/[^\s?#]*)?$/i.test(portal))
    return null;
  return <a className="underline" href={portal} rel="noreferrer">Open Lawyered</a>;
}
