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
