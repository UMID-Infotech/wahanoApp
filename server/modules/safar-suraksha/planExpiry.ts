//
// When a purchased Safar Suraksha plan ends, and how many days are left. Used by the admin dashboard
// stats (Active SafarSuraksha / Upcoming Renew SafarSuraksha). Same rules as the driver panel:
//   - the plan starts on the day the application was created
//   - new plans use days, old orders keep their original calendar period
//   - days are counted in Indian time (IST), not counting today

// A plan is "about to expire" when this many days (or fewer) are left
export const RENEWAL_WINDOW_DAYS = 30;

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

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

export const getPlanExpiry = (
  purchasedAt: Date,
  pricePeriod: string,
  now: Date,
  validityDays?: number,
) => {
  const months = PERIOD_MONTHS[pricePeriod] ?? 12;

  const expiryDate = validityDays
    ? fromIstDayNumber(istDayNumber(purchasedAt) + validityDays)
    : addMonths(purchasedAt, months);
  const daysLeft = Math.max(0, istDayNumber(expiryDate) - istDayNumber(now));
  const isActive = istDayNumber(expiryDate) > istDayNumber(now);

  return {
    expiryDate,
    daysLeft,
    isActive,
    // Running, but 30 days (or fewer) are left
    isExpiringSoon: isActive && daysLeft <= RENEWAL_WINDOW_DAYS,
  };
};
