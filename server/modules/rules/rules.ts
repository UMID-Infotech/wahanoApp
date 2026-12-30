import { Rules } from "../operations/models.js";
import { defaults, validate, type Scope, type Values } from "./policy.js";
export const safar = "SAFAR_SURAKSHA";
export function pick(scope: Scope, row: object) {
  const values: Values = {};
  for (const key of Object.keys(defaults[scope])) {
    const value = (row as Values)[key];
    if (typeof value === "boolean" || typeof value === "number")
      values[key] = value;
  }
  return values;
}
class InvalidRule extends Error {
  readonly status = 409;
}

export async function findActiveRule<S extends Scope>(
  scope: S,
  code = "",
  at = new Date(),
) {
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
  if (!row) return null;
  const values = pick(scope, row);
  if (!validate(scope, values))
    throw new InvalidRule(
      "Saved business rules are incomplete or invalid. Configure " +
        scope +
        " in Business Rules.",
    );
  return {
    version: row.version,
    id: row._id,
    values: values as (typeof defaults)[S],
  };
}
// Only reporting may continue without a usable rule. Database errors still propagate.
export async function reportCommissionRule(at: Date) {
  try {
    return await findActiveRule("commission", safar, at);
  } catch (error) {
    if (error instanceof InvalidRule) return null;
    throw error;
  }
}
export async function activeRules<S extends Scope>(
  scope: S,
  code = "",
  at = new Date(),
) {
  const rule = await findActiveRule(scope, code, at);
  if (!rule)
    throw Object.assign(
      new Error(
        "Configure " + scope + " in Business Rules before using this feature.",
      ),
      { status: 409 },
    );
  return rule;
}
