// apps/mobile/src/testing/fixtures/faqFixtures.ts

// FIXTURE DATA. It proves layout only and is NOT live data.
// Used while USE_HOME_FIXTURES (constants/homeConstants.ts) is true.
// Source: the FAQ page design, which repeats one question five times.
// To go live: set USE_HOME_FIXTURES to false, then delete this file.
import { FAQ_SAMPLE_ANSWER } from "../../constants/serviceDetailsConstants";
import type { ServiceFaq } from "../../types/ServiceDetails";

export const FIXTURE_FAQS: ServiceFaq[] = [1, 2, 3, 4, 5].map((number) => ({
  id: `faq-sample-${number}`,
  question: "What is Safar Suraksha Plan?",
  answer: FAQ_SAMPLE_ANSWER,
}));