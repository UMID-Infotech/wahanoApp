export function publicOffers<
  T extends { serviceId?: unknown; serviceCode?: string; status: string },
>(
  service: {
    _id: unknown;
    code: string;
    isActive: boolean;
    webVisible: boolean;
    mobileVisible?: boolean;
    comingSoon: boolean;
  },
  plans: T[],
  channel: "web" | "mobile" = "web",
) {
  const visible =
    channel === "mobile" ? service.mobileVisible !== false : service.webVisible;
  if (!service.isActive || !visible || service.comingSoon) return [];
  return plans.filter(
    (plan) =>
      plan.status === "active" &&
      (plan.serviceCode ?? "SAFAR_SURAKSHA") === service.code &&
      (plan.serviceId == null ||
        String(plan.serviceId) === String(service._id)),
  );
}

// Review subscriptions have a distinct commercial record. Public catalogue content
// must never supply their price or disclose provider purchase cost.
export function publicReviewRates(
  service: {
    _id: unknown;
    code: string;
    isActive: boolean;
    webVisible: boolean;
    mobileVisible?: boolean;
    comingSoon: boolean;
  },
  rates: {
    _id: unknown;
    service: unknown;
    name: string;
    days: number;
    pricePaise: number;
    gstPercent: number;
    active?: boolean | null;
  }[],
  channel: "web" | "mobile",
) {
  if (
    service.code !== "REVIEW_RATING" ||
    !service.isActive ||
    service.comingSoon ||
    (channel === "mobile"
      ? service.mobileVisible === false
      : !service.webVisible)
  )
    return [];
  return rates
    .filter(
      (rate) =>
        rate.active === true &&
        String(rate.service) === String(service._id) &&
        Number.isSafeInteger(rate.days) &&
        rate.days > 0 &&
        Number.isSafeInteger(rate.pricePaise) &&
        rate.pricePaise >= 0 &&
        Number.isFinite(rate.gstPercent) &&
        rate.gstPercent >= 0 &&
        rate.gstPercent <= 100,
    )
    .map((rate) => ({
      id: String(rate._id),
      name: rate.name,
      validityDays: rate.days,
      totalAmount:
        (rate.pricePaise +
          Math.round((rate.pricePaise * rate.gstPercent) / 100)) /
        100,
      gstPercent: rate.gstPercent,
    }));
}
