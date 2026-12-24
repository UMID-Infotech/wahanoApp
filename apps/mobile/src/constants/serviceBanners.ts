import { sharedArtwork } from "../../../../packages/theme/driver";

export interface ServiceBanner {
  id: string;
  title: string;
  headline: string;
  points: readonly string[];
  background: string;
  illustration: string;
}

// Replace this static list with admin content when the contract is ready.
export const serviceBanners: readonly ServiceBanner[] = [
  {
    id: "driver-reputation",
    title: "Apni Driver",
    headline: "Reputation Bano",
    points: [
      "Genuine Reviews Paaye",
      "Passengers Ka Trust Jeete",
      "Zyada Booking Paayen",
    ],
    background: sharedArtwork.lavenderIce,
    illustration: sharedArtwork.driverReputation,
  },
];
