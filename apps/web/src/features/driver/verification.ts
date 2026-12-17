export const states = {
  not_submitted: "Not submitted",
  pending: "Pending",
  resubmitted: "Resubmitted",
  approved: "Approved",
  rejected: "Rejected",
};
export type DriverRow = {
  services?: string[];
  badge: string;
  badgeAt?: string;
  id: string;
  name: string;
  phone?: string;
  email: string;
  status: string;
  blocked: boolean;
  registration?: string;
  verification: keyof typeof states;
  createdAt?: string;
  updatedAt?: string;
};
export type Profile = DriverRow & {
  licence?: string;
  validUntil?: string;
  category?: string;
  make?: string;
  remarks?: string;
  revision?: string;
  media: string[];
  reviewEligible: boolean;
};
export const sides = ["front", "rear", "left", "right"];
export const panel = "rounded-xl border bg-surface p-4 shadow-sm space-y-3";
