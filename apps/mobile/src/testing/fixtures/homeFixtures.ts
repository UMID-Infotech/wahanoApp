// apps/mobile/src/testing/fixtures/homeFixtures.ts

// FIXTURE DATA. It proves layout only and is NOT live data.
// Home uses it while USE_HOME_FIXTURES (constants/homeConstants.ts) is true.
// Source: the Home screen design. The banner is a low-resolution crop of it.
// To go live: set USE_HOME_FIXTURES to false, then delete this file and
// assets/images/fixtures/.
import { SAFAR_SERVICE_SLUG } from "../../constants/serviceDetailsConstants";
import type { FeaturedPlan } from "../../services/third-party/safar-suraksha/types";
import type { Service } from "../../types/Service";

const heroBanner = require("../../../assets/images/fixtures/hero-safar-suraksha.jpg");

// Hero slider. The same banner is repeated so the slider and its dots can
// be tried. Replace the second item with the real second banner later.
export const FIXTURE_FEATURED_PLANS: FeaturedPlan[] = [
  {
    id: "fixture-hero-1",
    slug: "fixture-hero-1",
    name: "Safar Suraksha Registration - Full Process",
    bannerUri: "",
    bannerSource: heroBanner,
    videoUrl: "",
  },
  {
    id: "fixture-hero-2",
    slug: "fixture-hero-2",
    name: "Safar Suraksha Registration - Full Process",
    bannerUri: "",
    bannerSource: heroBanner,
    videoUrl: "",
  },
];

const BLUE_TINT = "#E6F2FF";
const LAVENDER_TINT = "#EFEAFB";
const PINK_TINT = "#F6EEFA";
const BLUE_ICON = "#2F5BEA";
const PURPLE_ICON = "#3B1D8F";

// "Everything for your drive" cards, in this order.
export const FIXTURE_SERVICES: Service[] = [
  {
    id: "fixture-safar-suraksha",
    code: "SAFAR_SURAKSHA",
    // Same slug as the real Safar service, so the page link keeps working later.
    slug: SAFAR_SERVICE_SLUG,
    name: "Safar Suraksha Plan",
    description: "",
    icon: "",
    image: "",
    displayOrder: 1,
    iconName: "shield-checkmark-outline",
    iconBackground: PURPLE_ICON,
    tint: LAVENDER_TINT,
  },
  {
    id: "fixture-challan",
    code: "CHALLAN",
    slug: "challan-check-pay",
    name: "Challan Check & Pay",
    description: "",
    icon: "",
    image: "",
    displayOrder: 2,
    iconName: "receipt-outline",
    iconBackground: BLUE_ICON,
    tint: BLUE_TINT,
  },
  {
    id: "fixture-driver-rating",
    code: "REVIEW_RATING",
    slug: "driver-rating-reviews",
    name: "Driver Rating & Reviews",
    description: "",
    icon: "",
    image: "",
    displayOrder: 3,
    iconName: "star-outline",
    iconBackground: BLUE_ICON,
    tint: PINK_TINT,
  },
];