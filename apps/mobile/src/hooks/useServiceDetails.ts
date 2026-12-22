// apps/mobile/src/hooks/useServiceDetails.ts
import { useMemo } from "react";

import { USE_HOME_FIXTURES } from "../constants/homeConstants";
import { FIXTURE_SERVICE_DETAILS } from "../testing/fixtures/serviceDetailsFixtures";
import type { ServiceDetails } from "../types/ServiceDetails";

export type ServiceDetailsStatus = "loading" | "success" | "error";

interface ServiceDetailsResult {
  status: ServiceDetailsStatus;
  // null = this service has no page (yet)
  details: ServiceDetails | null;
  errorMessage: string | null;
  retry: () => void;
}

const noop = () => undefined;

// Page content for one service, found by its slug.
// While USE_HOME_FIXTURES is true it comes from the static sample content.
//
// TODO(backend): when going live, load it here and return the same shape.
// The screen already handles loading, error and "no page" states.
// Data sources (verify with the backend owner first):
//   banner      <- plan.media.mobileBanner
//   highlights  <- plan.highlights[].text (showOnBanner)
//   price       <- plan.price.totalAmount + validityDays
//   features    <- no contract yet (benefits only has a title)
//   faqs        <- GET /api/faqs?service=SAFAR_SURAKSHA&channel=mobile
export function useServiceDetails(slug: string): ServiceDetailsResult {
  const details = useMemo(
    () =>
      USE_HOME_FIXTURES
        ? (FIXTURE_SERVICE_DETAILS.find((item) => item.slug === slug) ?? null)
        : null,
    [slug],
  );

  return { status: "success", details, errorMessage: null, retry: noop };
}