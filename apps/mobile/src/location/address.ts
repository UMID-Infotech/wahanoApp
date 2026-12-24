import type { LocationGeocodedAddress } from "expo-location";
import type { LocationResult } from "./capture";

type Fix = Extract<LocationResult, { status: "ok" }>;
type Place = Partial<LocationGeocodedAddress>;
type Lookup = (point: { latitude: number; longitude: number }) => Promise<Place[]>;

function clean(value?: string | null) {
  return value?.replace(/\s+/g, " ").trim() || null;
}

export function formatPlace(place: Place) {
  const city = clean(place.city);
  const state = clean(place.region);
  // Expo uses district for a neighbourhood and subregion for the admin district.
  const locality = clean(place.district);
  const district = clean(place.subregion);
  const postalCode = clean(place.postalCode);
  const countryCode = clean(place.isoCountryCode)?.toUpperCase();
  const country = clean(place.country) || (countryCode && countryCode !== "IN" ? countryCode : "India");
  const street = [clean(place.streetNumber), clean(place.street)].filter(Boolean).join(" ");
  const parts = [clean(place.name), street, locality, city, district, state, postalCode];
  const formatted = clean(place.formattedAddress);
  // A country default alone does not identify a pickup or drop-off point.
  if (!formatted && !parts.some(Boolean)) return null;
  const seen = new Set<string>();
  const composed = [...parts, country].filter(part => {
    if (!part || seen.has(part.toLowerCase())) return false;
    seen.add(part.toLowerCase());
    return true;
  }).join(", ");
  return { city, state, locality, district, postalCode, country,
    address: (formatted || composed).slice(0, 500).trim() };
}

export async function resolveAddress(
  fix: Fix,
  lookup: Lookup,
  active: () => boolean,
  timeoutMs = 8000,
) {
  const unavailable = { ...fix, place: null, address: "Address unavailable" };
  const inactive = { status: "inactive" } as const;
  if (!active()) return inactive;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const places = await Promise.race([
      lookup({ latitude: fix.lat, longitude: fix.lng }),
      new Promise<null>(resolve => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
    if (!active()) return inactive;
    for (const row of places ?? []) {
      const place = formatPlace(row);
      if (place) return { ...fix, place, address: place.address };
    }
    return unavailable;
  } catch {
    return active() ? unavailable : inactive;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
