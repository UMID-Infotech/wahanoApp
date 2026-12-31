import { ensurePublicReviewCode } from "../reviews/publicLink.js";
import express from "express";
import mongoose from "mongoose";
import { Rules } from "../operations/models.js";
import Service from "../services/Service.js";
import User from "../users/User.js";
import { Trial } from "../reviews/models.js";
import {
  defaults,
  nextMonth,
  validate,
  type Scope,
  walletQuote,
  commission,
} from "./policy.js";
import { activeRules, findActiveRule, commonTarget, pick } from "./rules.js";
export const ruleRoutes = express.Router();
const isScope = (v: unknown): v is Scope =>
  typeof v === "string" && Object.hasOwn(defaults, v);
ruleRoutes.get("/", async (_req, res) => {
  const [services, rows, grants] = await Promise.all([
    Service.find().select("code name").sort({ displayOrder: 1 }).lean(),
    Rules.find().sort({ version: -1 }).populate("changedBy", "name").lean(),
    Trial.find()
      .sort({ createdAt: -1 })
      .populate("driver", "name")
      .populate("assignedBy", "name")
      .lean(),
  ]);
  const history = rows.flatMap((row) => {
    const scopes: Scope[] = isScope(row.scope)
      ? [row.scope]
      : ["commission", "wallet", "review"];
    return scopes.map((scope) => ({
      scope,
      serviceCode: row.serviceCode ?? "",
      version: row.version,
      effectiveAt: row.effectiveAt,
      createdAt: (row as { createdAt?: Date }).createdAt,
      by: row.changedBy,
      values: pick(scope, row),
      previous: row.previous,
    }));
  });
  res.json({
    services,
    history,
    commonTarget: await commonTarget(new Date()),
    nextTarget: await commonTarget(nextMonth(new Date())),
    grants,
    defaults,
    now: new Date(),
    version: rows[0]?.version ?? 0,
  });
});
ruleRoutes.post("/preview", (req, res) => {
  const { scope, values, price, discount, available, ordinal } = req.body ?? {};
  if (!isScope(scope) || !validate(scope, values)) {
    res.status(400).json({ message: "Check rule values and target rates." });
    return;
  }
  if (scope === "commission" && Number.isSafeInteger(ordinal) && ordinal > 0) {
    res.json({
      agent: commission(values as typeof defaults.commission, false, ordinal),
      franchise: commission(
        values as typeof defaults.commission,
        true,
        ordinal,
      ),
    });
    return;
  }
  if (scope === "wallet") {
    try {
      res.json(
        walletQuote(
          values as typeof defaults.wallet,
          price,
          discount,
          available,
          new Date(),
        ),
      );
      return;
    } catch {
      res.status(400).json({ message: "Check purchase and wallet values." });
      return;
    }
  }
  res.status(400).json({ message: "Enter a valid sale number." });
});
ruleRoutes.put("/", async (req, res) => {
  const { scope, values, version, timing, serviceCode } = req.body ?? {};
  if (
    !isScope(scope) ||
    !validate(scope, values) ||
    !["now", "next"].includes(timing) ||
    typeof serviceCode !== "string" ||
    (scope === "commission"
      ? !(await Service.exists({ code: serviceCode }))
      : serviceCode !== "")
  ) {
    res.status(400).json({
      message:
        "Check the service, effective date and values. The higher rate must cover the base rate.",
    });
    return;
  }
  const latest = await Rules.findOne().sort({ version: -1 }).lean();
  if (version !== (latest?.version ?? 0)) {
    res.status(409).json({ message: "Rules changed. Refresh before saving." });
    return;
  }
  const now = new Date(),
    effectiveAt = timing === "next" ? nextMonth(now) : now;
  const current = await findActiveRule(scope, serviceCode, effectiveAt).catch(
    (error) => {
      if ((error as { status?: number }).status !== 409) throw error;
      return null;
    },
  );
  if (
    current &&
    Object.keys(values).every(
      (k) => values[k] === (current.values as Record<string, unknown>)[k],
    )
  ) {
    res.status(400).json({ message: "No changes for this date." });
    return;
  }
  try {
    const row = await Rules.create({
      ...values,
      sharedTarget:
        scope === "commission"
          ? values.target !== (await commonTarget(effectiveAt))
          : undefined,
      scope,
      serviceCode,
      version: version + 1,
      effectiveAt,
      changedBy: req.user!._id,
      previous: current?.values ?? null,
    });
    res.locals.change = {
      target: "Version " + row.version,
      subjectId: row._id,
      before: current?.values ?? null,
      after: values,
    };
    res.json({ success: true, version: row.version });
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res.status(409).json({ message: "Rules changed. Refresh before saving." });
  }
});
ruleRoutes.post("/trials", async (req, res) => {
  const { driver, allocated, requestKey } = req.body ?? {};
  if (
    !mongoose.isObjectIdOrHexString(driver) ||
    !Number.isSafeInteger(allocated) ||
    allocated < 1 ||
    allocated > 100000 ||
    typeof requestKey !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(requestKey) ||
    !(await User.exists({
      _id: driver,
      role: "driver",
      status: "active",
      blockedAt: null,
    }))
  ) {
    res
      .status(400)
      .json({ message: "Select an active driver and enter 1–100,000 rides." });
    return;
  }
  const active = await activeRules("review");
  try {
    const grant = await Trial.create({
      driver,
      allocated,
      requestKey,
      used: 0,
      kind: "extension",
      rules: active.id,
      assignedBy: req.user!._id,
    });
    await ensurePublicReviewCode(driver).catch(() =>
      console.warn("Public driver link will be provisioned on profile read."),
    );
    res.locals.change = {
      target: driver,
      subjectId: grant._id,
      after: { allocated },
    };
    res.status(201).json({ success: true });
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res
      .status(409)
      .json({ message: "Trial already granted. Refresh history." });
  }
});
