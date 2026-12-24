export function publicOffers(service, plans, channel = "web") {
    const visible = channel === "mobile" ? service.mobileVisible !== false : service.webVisible;
    if (!service.isActive || !visible || service.comingSoon)
        return [];
    return plans.filter((plan) => plan.status === "active" &&
        (plan.serviceCode ?? "SAFAR_SURAKSHA") === service.code &&
        (plan.serviceId == null ||
            String(plan.serviceId) === String(service._id)));
}
//# sourceMappingURL=publicOffers.js.map