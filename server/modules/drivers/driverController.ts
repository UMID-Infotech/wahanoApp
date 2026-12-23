import { coverage } from "../../integrations/lawyered/planMapping.js";
//
// Endpoints for the logged-in driver's own panel.
//   GET /api/driver/safar-suraksha  -> every plan the driver purchased (with days left until renewal),
//                                 plus the active plan / last expired plan used by the stat cards
//
// A driver's Safar Suraksha applications are matched to their account by the user link saved on the
// application (or, for older applications, the email / mobile number they used).
import type { RequestHandler } from "express";

import SafarSurakshaApplication, {
  type SafarSurakshaApplicationDocument,
} from "../safar-suraksha/SafarSurakshaApplication.js";

// Day boundaries are counted in Indian time, so "today" matches what the driver sees
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// A plan is "about to expire" when this many days (or fewer) are left
const RENEWAL_WINDOW_DAYS = 30;

const PERIOD_MONTHS: Record<string, number> = {
  month: 1,
  quarter: 3,
  year: 12,
};

// Whole calendar days since 1970 (in IST)
const istDayNumber = (date: Date): number =>
  Math.floor((date.getTime() + IST_OFFSET_MS) / DAY_MS);

const fromIstDayNumber = (day: number): Date =>
  new Date(day * DAY_MS - IST_OFFSET_MS);

// Start date + plan period, counted in calendar months.
// e.g. 31 Jan + 1 month = 28/29 Feb (never spills into March).
const addMonths = (start: Date, months: number): Date => {
  const shifted = new Date(start.getTime() + IST_OFFSET_MS);
  const dayOfMonth = shifted.getUTCDate();

  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + months);

  const lastDay = new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0),
  ).getUTCDate();

  shifted.setUTCDate(Math.min(dayOfMonth, lastDay));

  return fromIstDayNumber(Math.floor(shifted.getTime() / DAY_MS));
};

type PlanSummary = ReturnType<typeof describe>;

export const describe = (
  application: SafarSurakshaApplicationDocument,
  now: Date,
) => {
  const months = PERIOD_MONTHS[application.plan.pricePeriod] ?? 12;

  const state = coverage(application, now);
  const start = application.activatedAt ?? application.createdAt;
  const startDate = fromIstDayNumber(istDayNumber(start));
  const expiryDate =
    application.expiresAt ??
    (application.plan.validityDays
      ? fromIstDayNumber(istDayNumber(start) + application.plan.validityDays)
      : addMonths(start, months));

  // Days left not counting today: registered today on a 1-year plan -> 365
  const daysLeft = Math.max(0, istDayNumber(expiryDate) - istDayNumber(now));

  const activationStatus =
    state === "active" && expiryDate <= now ? "expired" : state;
  const isActive = activationStatus === "active";

  return {
    applicationNumber: application.applicationNumber,
    planSlug: application.plan.slug,
    planName: application.plan.name,
    providerName: application.plan.providerName,
    period: application.plan.pricePeriod,
    startDate,
    expiryDate,
    daysLeft,
    isActive,
    activationStatus,
    // Running, but 30 days (or fewer) are left
    isExpiringSoon: isActive && daysLeft <= RENEWAL_WINDOW_DAYS,
  };
};

// Adds the renewal flags. A plan counts as already renewed when the driver bought the same plan
// again and the newer purchase lasts longer, so the old row is not flagged red any more.
const withRenewal = (plans: PlanSummary[]) =>
  plans.map((plan) => {
    const isRenewed = plans.some(
      (other) =>
        other !== plan &&
        (other.isActive || other.activationStatus === "scheduled") &&
        other.planSlug === plan.planSlug &&
        other.expiryDate.getTime() > plan.expiryDate.getTime(),
    );

    return {
      ...plan,
      isRenewed,
      // Red row + Renew button: about to expire, or already expired, and not renewed yet
      needsRenewal:
        (plan.isActive || plan.activationStatus === "expired") &&
        !isRenewed &&
        plan.daysLeft <= RENEWAL_WINDOW_DAYS,
    };
  });

// GET /api/driver/safar-suraksha
export const getMySafarSuraksha: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      res
        .status(401)
        .json({ success: false, message: "Authentication required." });
      return;
    }

    // Applications linked to this account, plus older ones made with the same email / mobile
    const matchers: Array<Record<string, unknown>> = [
      { user: user._id },
      { "driver.email": user.email.toLowerCase() },
    ];

    if (user.phone) matchers.push({ "driver.phone": user.phone });

    // Cancelled orders never count; confirmed = paid (or free) orders
    const applications = await SafarSurakshaApplication.find({
      $or: matchers,
      status: "confirmed",
    }).sort({ createdAt: -1 });

    const now = new Date();
    const summaries = applications.map((application) =>
      describe(application, now),
    );
    const plans = withRenewal(summaries);

    // Of the plans that are still running, show the one that lasts longest
    const active =
      plans
        .filter((plan) => plan.isActive)
        .sort((a, b) => b.expiryDate.getTime() - a.expiryDate.getTime())[0] ??
      null;

    // No running plan: tell the driver about the most recent one that has ended
    const lastExpired = active
      ? null
      : (plans.find((p) => p.activationStatus === "expired") ?? null);

    res.status(200).json({
      success: true,
      plans, // every purchased plan, newest first
      activePlan: active,
      lastExpiredPlan: lastExpired,
    });
  } catch (error) {
    console.error("Get driver Safar Suraksha error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
