// Public content uses master pricing; Safar keeps its explicitly linked technical checkout identity.
export type Commercial = {
  commercePlanId?: unknown;
  code?: string;
  pricePaise?: number | null;
  gstPercent?: number | null;
  validityDays?: number | null;
  costPaise?: number | null;
};
export function matchesCommercial(service: Commercial, id: unknown) {
  return (
    !service.commercePlanId || String(service.commercePlanId) === String(id)
  );
}
export function safarCommercial<
  T extends { _id?: unknown; price: any; validityDays?: number | null },
>(service: Commercial, plan: T): T {
  const safar = !service.code || service.code === "SAFAR_SURAKSHA";
  if (
    safar &&
    (!service.commercePlanId || !matchesCommercial(service, plan._id))
  )
    return plan;
  if (
    service.pricePaise == null ||
    service.gstPercent == null ||
    service.validityDays == null
  )
    return safar
      ? plan
      : {
          ...plan,
          validityDays: service.validityDays ?? undefined,
          price: {
            ...plan.price,
            amount: undefined,
            gstPercent: undefined,
            totalAmount: undefined,
            isPlaceholder: true,
          },
        };
  return {
    ...plan,
    validityDays: service.validityDays,
    price: {
      ...plan.price,
      amount: service.pricePaise / 100,
      gstPercent: service.gstPercent,
      totalAmount:
        (service.pricePaise +
          Math.round((service.pricePaise * service.gstPercent) / 100)) /
        100,
      isPlaceholder: false,
    },
  };
}
export function reviewCommercial<
  T extends {
    _id?: unknown;
    pricePaise: number;
    gstPercent: number;
    days: number;
  },
>(service: Commercial, rate: T): T {
  if (
    !service.commercePlanId ||
    !matchesCommercial(service, rate._id) ||
    service.pricePaise == null ||
    service.gstPercent == null ||
    service.validityDays == null
  )
    return rate;
  return {
    ...rate,
    pricePaise: service.pricePaise,
    gstPercent: service.gstPercent,
    days: service.validityDays,
  };
}
export function publicOffers<
  T extends {
    _id?: unknown;
    serviceId?: unknown;
    serviceCode?: string;
    status: string;
  },
>(
  service: {
    _id: unknown;
    commercePlanId?: unknown;
    pricePaise?: number | null;
    gstPercent?: number | null;
    validityDays?: number | null;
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
      (service.code !== "SAFAR_SURAKSHA" ||
        matchesCommercial(service, plan._id)) &&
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
    commercePlanId?: unknown;
    pricePaise?: number | null;
    gstPercent?: number | null;
    validityDays?: number | null;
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
    .filter((rate) => matchesCommercial(service, rate._id))
    .map((rate) => reviewCommercial(service, rate))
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
