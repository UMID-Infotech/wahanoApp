export interface ReviewProfile {
  name: string;
  photo: string | null;
  age: number | null;
  experienceYears: number | null;
  city: string | null;
  about: string | null;
  verified: boolean;
  completedTrips: number;
  average: number | null;
  total: number;
  distribution: { stars: number; count: number }[];
  vehicle: { make: string; category: string; photos: string[] } | null;
  reviews: {
    id: string;
    name: string;
    stars: number;
    comment: string;
    submittedAt: string;
  }[];
  page: number;
  hasMore: boolean;
  publicCode?: string | null;
  phone?: string | null;
}
