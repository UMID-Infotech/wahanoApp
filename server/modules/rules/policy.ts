// Numeric/boolean shapes identify fields; never used as commercial values.
export const defaults = {
  commission: {
    agentPaise: 0,
    franchisePaise: 0,
    target: 0,
    aboveTargetPaise: 0,
  },
  wallet: {
    spendPaise: 0,
    coins: 0,
    coinPaise: 0,
    unlockMonths: 0,
    minCoins: 0,
    maxPercent: 0,
    expiryMonths: 0,
    autoRedeem: false,
  },
  review: { dailyReviews: 0, perRide: 0, visibilityMinutes: 0, trialRides: 0 },
};
export type Scope = keyof typeof defaults;
export type Values = Record<string, number | boolean>;
const limits: Record<string, [number, number]> = {
  agentPaise: [100, 100000000],
  franchisePaise: [100, 100000000],
  aboveTargetPaise: [100, 100000000],
  target: [1, 1000000],
  spendPaise: [1, 100000000],
  coins: [1, 1000000],
  coinPaise: [1, 100000000],
  unlockMonths: [0, 1200],
  minCoins: [0, 100000000],
  maxPercent: [1, 100],
  expiryMonths: [0, 1200],
  dailyReviews: [1, 100000],
  perRide: [1, 100000],
  visibilityMinutes: [0, 525600],
  trialRides: [0, 100000],
};
export function validate(scope: Scope, input: unknown): input is Values {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const values = input as Values;
  const keys = Object.keys(defaults[scope]);
  return (
    Object.keys(values).length === keys.length &&
    keys.every((k) => {
      const value = values[k];
      if (k === "autoRedeem") return typeof value === "boolean";
      const [min, max] = limits[k]!;
      return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= min &&
        value <= max
      );
    }) &&
    (scope !== "commission" ||
      Number(values.aboveTargetPaise) >= Number(values.franchisePaise))
  );
}
const offset = 19800000;
export function addMonthsIST(at: Date, months: number) {
  const d = new Date(at.getTime() + offset);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  d.setUTCDate(Math.min(day, end.getUTCDate()));
  return new Date(d.getTime() - offset);
}
export function nextMonth(at: Date) {
  const d = new Date(at.getTime() + offset);
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - offset,
  );
}
export function commission(
  rate: typeof defaults.commission,
  franchise: boolean,
  ordinal: number,
) {
  return franchise
    ? ordinal > rate.target
      ? rate.aboveTargetPaise
      : rate.franchisePaise
    : rate.agentPaise;
}
export function walletQuote(
  rule: typeof defaults.wallet,
  price: number,
  discount: number,
  available: number,
  at: Date,
) {
  if (
    [price, discount, available].some(
      (v) => !Number.isSafeInteger(v) || v < 0,
    ) ||
    discount > price
  )
    throw Error("Invalid wallet inputs");
  const net = price - discount;
  const redeem =
    rule.autoRedeem && available >= rule.minCoins
      ? Math.min(
          available,
          Math.floor((net * rule.maxPercent) / (100 * rule.coinPaise)),
        )
      : 0;
  const spent = redeem >= rule.minCoins ? redeem : 0;
  const credit =
    Math.floor((net - spent * rule.coinPaise) / rule.spendPaise) * rule.coins;
  if (!Number.isSafeInteger(credit)) throw Error("Invalid coin amount");
  const unlock = addMonthsIST(at, rule.unlockMonths);
  return {
    spent,
    credit,
    remaining: available - spent,
    unlock,
    expires: rule.expiryMonths ? addMonthsIST(unlock, rule.expiryMonths) : null,
  };
}
