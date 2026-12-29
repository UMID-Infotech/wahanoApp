export interface ReviewProfile {
  name: string;
  photo: string | null;
  age: number | null;
  experienceYears: number | null;
  city: string | null;
  state?: string | null;
  about: string | null;
  verified: boolean;
  completedTrips: number;
  average: number | null;
  total: number;
  distribution: { stars: number; count: number }[];
  vehicle: PublicVehicle | null;
  vehicles?: PublicVehicle[];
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

export interface PublicVehicle {
  id?: string;
  make: string;
  category: string;
  model?: string | null;
  colour?: string | null;
  seats?: number | null;
  registration?: string | null;
  photos: string[];
  video?: string | null;
}
