import type { RequestHandler } from "express";
import { isObjectIdOrHexString } from "mongoose";
import Plan from "../safar-suraksha/SafarSurakshaPlan.js";
import { env } from "../../config/env.js";
import { externalProduct } from "./registry.js";

export const providerPlans: RequestHandler = async (_req, res) => {
  const plans = await Plan.find()
    .select("name slug updatedAt status providerPlanId")
    .sort({ createdAt: -1 });
  res.json({
    plans: plans.map((p) => ({
      id: p.id,
      name: p.name.en,
      slug: p.slug,
      status: p.status,
      updatedAt: p.updatedAt,
      product: externalProduct(p, env.LAWYERED_PLAN_MAP),
      source: p.providerPlanId
        ? "Plan"
        : externalProduct(p, env.LAWYERED_PLAN_MAP)
          ? "Environment"
          : "Unmapped",
    })),
  });
};
export const setProviderPlan: RequestHandler = async (req, res) => {
  const { product, updatedAt } = req.body ?? {};
  if (
    !isObjectIdOrHexString(req.params.id) ||
    !Number.isSafeInteger(product) ||
    product < 1 ||
    typeof updatedAt !== "string" ||
    !Number.isFinite(Date.parse(updatedAt))
  ) {
    res
      .status(400)
      .json({
        message:
          "Enter a positive integer Lawyered product ID and reload the plan.",
      });
    return;
  }
  const plan = await Plan.findOneAndUpdate(
    { _id: req.params.id, updatedAt: new Date(updatedAt) },
    { $set: { providerPlanId: product } },
    { runValidators: true },
  ).select("+providerPlanId");
  if (!plan) {
    res
      .status(409)
      .json({
        message: "Plan changed. Refresh and review its current mapping.",
      });
    return;
  }
  res.locals.change = {
    subjectId: plan._id,
    target: plan.name.en,
    before: { product: externalProduct(plan, env.LAWYERED_PLAN_MAP) },
    after: { product },
  };
  res.json({ success: true });
};
