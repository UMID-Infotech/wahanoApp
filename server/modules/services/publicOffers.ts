export function publicOffers<
  T extends { serviceId?: unknown; serviceCode?: string; status: string },
>(
  service: {
    _id: unknown;
    code: string;
    isActive: boolean;
    webVisible: boolean;
    comingSoon: boolean;
  },
  plans: T[],
) {
  if (!service.isActive || !service.webVisible || service.comingSoon) return [];
  return plans.filter(
    (plan) =>
      plan.status === "active" &&
      (plan.serviceCode ?? "SAFAR_SURAKSHA") === service.code &&
      (plan.serviceId == null ||
        String(plan.serviceId) === String(service._id)),
  );
}
