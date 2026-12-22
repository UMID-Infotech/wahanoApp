// apps/mobile/src/testing/fixtures/serviceDetailsFixtures.ts

// FIXTURE DATA. It proves layout only and is NOT live data.
// Used while USE_HOME_FIXTURES (constants/homeConstants.ts) is true.
// Source: the Safar Suraksha service page design. The banner is a crop of it.
// Only Safar Suraksha has a designed page. Other services show "coming soon".
// To go live: set USE_HOME_FIXTURES to false, then delete this file and
// assets/images/fixtures/.
import {
  FAQ_SAMPLE_ANSWER,
  SAFAR_SERVICE_SLUG,
} from "../../constants/serviceDetailsConstants";
import type { ServiceDetails } from "../../types/ServiceDetails";

const safarBanner = require("../../../assets/images/fixtures/service-safar-suraksha-banner.jpg");

export const FIXTURE_SERVICE_DETAILS: ServiceDetails[] = [
  {
    // Same slug as the real Safar service.
    slug: SAFAR_SERVICE_SLUG,
    name: "Safar Suraksha Plan",
    bannerUri: "",
    bannerSource: safarBanner,
    highlights: [
      "Roadside Legal Assistance 24×7",
      "Dedicated Digital Dashboard",
      "Free Accidental Insurance",
    ],
    price: { prefix: "Only at", amountText: "₹1999", periodText: "/year" },
    featuresTitle: "Plan Features",
    features: [
      {
        id: "roadside-legal",
        title: "Roadside Legal Assistance",
        description: "On-road legal help, anytime",
        iconName: "headset-outline",
      },
      {
        id: "dashboard",
        title: "Dedicated Dashboard",
        description: "Manage documents & check challans",
        iconName: "laptop-outline",
      },
      {
        id: "free-points",
        title: "1,100 Free Points",
        description: "Use for challan convenience fees",
        iconName: "cash-outline",
      },
      {
        id: "insurance",
        title: "Accidental Insurance",
        description: "₹5 Lakh Death Cover & ₹1.50 Lakh Hospital Expenses",
        iconName: "medkit-outline",
      },
    ],
    faqsTitle: "FAQs – Safar Suraksha Plan",
    faqs: [
      {
        id: "what-is-safar",
        question: "What is Safar Suraksha Plan?",
        answer: FAQ_SAMPLE_ANSWER,
      },
    ],
  },
];