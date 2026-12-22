// apps/mobile/src/hooks/useFaqs.ts
import { fetchServiceFaqs } from "../api/supportApi";
import { FAQ_SERVICE_CODE } from "../constants/faqConstants";
import { USE_HOME_FIXTURES } from "../constants/homeConstants";
import { FIXTURE_FAQS } from "../testing/fixtures/faqFixtures";
import type { ServiceFaq } from "../types/ServiceDetails";
import { useRemoteData } from "./useRemoteData";

// Must be a stable function (declared outside the component).
const fetchSafarFaqs = () => fetchServiceFaqs(FAQ_SERVICE_CODE);

// FAQs for the FAQ page.
// Uses the static sample list while USE_HOME_FIXTURES is true.
export function useFaqs() {
  const { data, ...rest } = useRemoteData<ServiceFaq>(fetchSafarFaqs, {
    fixture: USE_HOME_FIXTURES ? FIXTURE_FAQS : undefined,
  });
  return { faqs: data, ...rest };
}