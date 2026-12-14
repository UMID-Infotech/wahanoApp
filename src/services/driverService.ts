// wahano-insurance/src/services/driverService.ts
//
// API for the logged-in driver's own panel.
import { apiRequest } from "./api";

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
  isExpiringSoon: boolean; // running, but 30 days or fewer are left
  isRenewed: boolean; // the driver already bought this plan again (newer purchase lasts longer)
  needsRenewal: boolean; // about to expire (or expired) and not renewed yet -> red row + Renew button
}

export interface DriverInsurance {
  plans: DriverPlan[]; // every plan the driver purchased, newest first
  activePlan: DriverPlan | null;
  lastExpiredPlan: DriverPlan | null; // only set when there is no active plan
}

export const getMyInsurance = async (): Promise<DriverInsurance> => {
  const data = await apiRequest<DriverInsurance & { success: boolean }>(
    "/api/driver/insurance",
  );

  return {
    plans: data.plans ?? [],
    activePlan: data.activePlan,
    lastExpiredPlan: data.lastExpiredPlan,
  };
};
