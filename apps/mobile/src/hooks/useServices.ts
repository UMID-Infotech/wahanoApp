// apps/mobile/src/hooks/useServices.ts
import { fetchMobileServices } from "../api/servicesApi";
import { USE_HOME_FIXTURES } from "../constants/homeConstants";
import { FIXTURE_SERVICES } from "../testing/fixtures/homeFixtures";
import type { Service } from "../types/Service";
import { useRemoteData } from "./useRemoteData";

// Mobile services for the Home "Everything for your drive" section.
// Uses the static sample list while USE_HOME_FIXTURES is true.
export function useServices() {
  const { data, ...rest } = useRemoteData<Service>(fetchMobileServices, {
    fixture: USE_HOME_FIXTURES ? FIXTURE_SERVICES : undefined,
  });
  return { services: data, ...rest };
}