// apps/mobile/src/hooks/useFeaturedPlans.ts
import { USE_HOME_FIXTURES } from "../constants/homeConstants";
import { fetchFeaturedSafarPlans } from "../services/third-party/safar-suraksha/api/client";
import type { FeaturedPlan } from "../services/third-party/safar-suraksha/types";
import { FIXTURE_FEATURED_PLANS } from "../testing/fixtures/homeFixtures";
import { useRemoteData } from "./useRemoteData";

// Featured Safar plans for the Home hero slider.
// Uses the static sample slides while USE_HOME_FIXTURES is true.
export function useFeaturedPlans() {
  const { data, ...rest } = useRemoteData<FeaturedPlan>(
    fetchFeaturedSafarPlans,
    { fixture: USE_HOME_FIXTURES ? FIXTURE_FEATURED_PLANS : undefined },
  );
  return { plans: data, ...rest };
}