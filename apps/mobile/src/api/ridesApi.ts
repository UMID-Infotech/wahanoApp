import { apiRequest } from "./apiClient";
import { API_BASE_URL, WEB_BASE_URL } from "../config/environment";
import { driverPublicUrl } from "../utils/publicProfileLink";

export type RidePoint = { lat: number; lng: number; address: string };
export type RideRecord = {
  rideId: string;
  startedAt: string;
  endedAt?: string;
  status: "ongoing" | "completed";
  start: RidePoint;
  end?: RidePoint;
  durationSeconds?: number;
  submitted?: boolean;
  reviewStatus?: "pending" | "verified" | "rejected";
  reviewVisible?: boolean;
  reviewVisibleAt?: string;
  ratings?: Record<string, number>;
  comment?: string;
};
export type RidePage = {
  page: number;
  current: RideRecord | null;
  eligibility: {
    canStart: boolean;
    reason: string | null;
    subscribed: boolean;
    remainingTrialRides: number;
  };
  count: number;
  rides: RideRecord[];
};
export type FeedbackQr = { rideId: string; feedbackUrl: string; qrSvg: string };
const base = "/api/driver/rides";
export const fetchRides = (page = 1) =>
  apiRequest<RidePage>(base + "?page=" + page);
export const startRide = (point: RidePoint) =>
  apiRequest<{ rideId: string; startedAt: string }>(base, {
    method: "POST",
    body: point,
  });
export const endRide = (id: string, point: RidePoint) =>
  apiRequest<{ rideId: string; submitted?: boolean; feedbackToken?: string }>(
    base + "/" + encodeURIComponent(id) + "/end",
    { method: "POST", body: point },
  );
export async function fetchRideQr(id: string): Promise<FeedbackQr> {
  // Use the same device-aware website origin as the public profile.
  const websiteOrigin = new URL(
    driverPublicUrl("_", API_BASE_URL, WEB_BASE_URL),
  ).origin;
  const result = await apiRequest<{ feedbackUrl: string; qrSvg: string }>(
    base + "/" + encodeURIComponent(id) + "/feedback-link",
    { method: "POST", body: { websiteOrigin } },
  );
  const link = new URL(result.feedbackUrl);
  if (
    link.origin !== websiteOrigin ||
    link.pathname !== "/ride-feedback" ||
    !/^#[\w-]{43}$/.test(link.hash) ||
    !result.qrSvg.startsWith("<svg")
  )
    throw new Error("Invalid ride feedback QR. Please try again.");
  return { rideId: id, ...result };
}
