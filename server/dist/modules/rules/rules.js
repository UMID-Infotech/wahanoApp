import { Rules } from "../operations/models.js";
import { defaults } from "./policy.js";
export const safar = "SAFAR_SURAKSHA";
export function pick(scope, row) {
    const values = { ...defaults[scope] };
    for (const key of Object.keys(values)) {
        const value = row[key];
        if (typeof value === "boolean" || typeof value === "number")
            values[key] = value;
    }
    return values;
}
export async function activeRules(scope, code = "", at = new Date()) {
    // Legacy unscoped commission rates belong to Safar, not Review subscriptions.
    const reviewCommission = scope === "commission" && code === "REVIEW_RATING";
    const row = await Rules.findOne({
        effectiveAt: { $lte: at },
        ...(reviewCommission
            ? { scope, serviceCode: code }
            : { $or: [{ scope, serviceCode: code }, { scope: { $exists: false } }] }),
    })
        .sort({ effectiveAt: -1, version: -1 })
        .lean();
    return {
        version: row?.version ?? 0,
        id: row?._id,
        values: pick(scope, row ??
            (reviewCommission
                ? { agentPaise: 0, franchisePaise: 0, aboveTargetPaise: 0, target: 0 }
                : {})),
    };
}
export async function baseline() {
    await Rules.init();
    await Rules.updateOne({ version: 1 }, {
        $setOnInsert: {
            version: 1,
            effectiveAt: new Date(),
            ...defaults.commission,
            ...defaults.wallet,
            ...defaults.review,
            bonusTarget: 0,
            bonusPaise: 0,
        },
    }, { upsert: true, timestamps: false });
}
//# sourceMappingURL=rules.js.map