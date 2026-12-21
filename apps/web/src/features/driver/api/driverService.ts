//
// API for the logged-in driver's own panel.
import { apiRequest } from "../../../shared/api/api";

export interface DriverPlan {
  applicationNumber: string;
  planSlug: string; // used to open the plan again for renewal
  planName: string;
  providerName: string;
  period: "month" | "quarter" | "year";
  startDate: string;
  expiryDate: string; // the day the plan has to be renewed
  daysLeft: number; // days until renewal, not counting today
  isActive: boolean;
  activationStatus?:
    | "active"
    | "pending"
    | "scheduled"
    | "attention"
    | "expired";
  isExpiringSoon: boolean; // running, but 30 days or fewer are left
  isRenewed: boolean; // the driver already bought this plan again (newer purchase lasts longer)
  needsRenewal: boolean; // about to expire (or expired) and not renewed yet -> red row + Renew button
}

export interface DriverSafarSuraksha {
  plans: DriverPlan[]; // every plan the driver purchased, newest first
  activePlan: DriverPlan | null;
  lastExpiredPlan: DriverPlan | null; // only set when there is no active plan
}

export const getMySafarSuraksha = async (): Promise<DriverSafarSuraksha> => {
  const data = await apiRequest<DriverSafarSuraksha & { success: boolean }>(
    "/api/driver/safar-suraksha",
  );

  return {
    plans: data.plans ?? [],
    activePlan: data.activePlan,
    lastExpiredPlan: data.lastExpiredPlan,
  };
};
