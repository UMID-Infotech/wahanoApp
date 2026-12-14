// These aliases let deployments with existing records upgrade without changing the data.
export const collectionNames = {
    plans: ["insuranceplans", "safar_suraksha_plans"],
    applications: ["insuranceapplications", "safar_suraksha_applications"],
    faqs: ["insurancefaqs", "safar_suraksha_faqs"],
};
export function resolveCollections(existing) {
    function resolve([legacy, current]) {
        if (existing.has(legacy) && existing.has(current)) {
            throw new Error(`Both ${legacy} and ${current} exist. Reconcile these collections before continuing.`);
        }
        return existing.has(legacy) ? legacy : current;
    }
    return {
        plans: resolve(collectionNames.plans),
        applications: resolve(collectionNames.applications),
        faqs: resolve(collectionNames.faqs),
    };
}
//# sourceMappingURL=collectionNames.js.map