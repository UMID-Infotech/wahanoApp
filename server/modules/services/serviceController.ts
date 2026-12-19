import { configuration, registry, actionFor } from "./registry.js";
import { Rules } from "../operations/models.js";
import type { RequestHandler } from "express";
import Service, { defaults, visible } from "./Service.js";
import mongoose from "mongoose";
const isBuiltIn = (code: string) => defaults.some((item) => item.code === code);
export const listServices =
  (admin = false): RequestHandler =>
  async (req, res) => {
    const services = await Service.find(
      admin ? {} : visible(req.query["channel"] === "mobile"),
    )
      .select(admin ? "+costPaise" : "-costPaise")
      .sort({
        displayOrder: 1,
        name: 1,
      });
    res.json({
      success: true,
      ...(admin ? { integrations: registry } : {}),
      services: admin
        ? services.map((s) => ({ ...s.toObject(), builtIn: isBuiltIn(s.code) }))
        : services.map((s) => ({ ...s.toObject(), action: actionFor(s) })),
    });
  };
export const saveService: RequestHandler = async (req, res) => {
  const { id } = req.params;
  const {
    code,
    name,
    slug,
    displayOrder,
    isActive,
    description = "",
    image = "",
    icon = "",
  } = req.body ?? {};
  if (
    (id && !mongoose.isObjectIdOrHexString(id)) ||
    ![name, slug, description, image, icon].every(
      (s) => typeof s === "string",
    ) ||
    ((!id || code !== undefined) && typeof code !== "string") ||
    typeof isActive !== "boolean" ||
    !Number.isSafeInteger(displayOrder)
  ) {
    res
      .status(400)
      .json({ success: false, message: "Invalid service fields." });
    return;
  }
  try {
    const flags: Record<string, boolean> = {};
    for (const key of [
      "badgeRequests",
      "webVisible",
      "mobileVisible",
      "purchaseEnabled",
      "comingSoon",
    ]) {
      if (req.body[key] === undefined) continue;
      if (typeof req.body[key] !== "boolean") {
        res.status(400).json({ message: "Invalid availability." });
        return;
      }
      flags[key] = req.body[key];
    }
    const current = id ? await Service.findById(id) : null;
    if (id && !current) {
      res.status(404).json({ message: "Service not found." });
      return;
    }
    const nextCode = code ?? current?.code;
    const builtin = current && isBuiltIn(current.code);
    if (
      (builtin && (current.slug !== slug || current.code !== nextCode)) ||
      (!builtin && isBuiltIn(nextCode))
    ) {
      res
        .status(409)
        .json({ message: "This service code or URL is reserved." });
      return;
    }
    if (
      current &&
      nextCode !== current.code &&
      (await Rules.exists({ serviceCode: current.code }))
    ) {
      res.status(409).json({
        message: "Business rules reference this code. Keep the existing code.",
      });
      return;
    }
    if (
      builtin &&
      ["pricePaise", "costPaise", "validityDays", "gstPercent"].some(
        (k) => req.body[k] !== undefined,
      )
    ) {
      res.status(400).json({ message: "Select a plan to update its pricing." });
      return;
    }
    const pricing: Record<string, number> = {};
    if (!isBuiltIn(current?.code ?? code)) {
      for (const key of [
        "pricePaise",
        "costPaise",
        "gstPercent",
        "validityDays",
      ]) {
        const value = req.body[key];
        if (value === undefined) continue;
        const max =
          key === "gstPercent"
            ? 100
            : key === "validityDays"
              ? 36500
              : 1000000000;
        if (
          !Number.isFinite(value) ||
          value < (key === "validityDays" ? 1 : 0) ||
          value > max ||
          (key !== "gstPercent" && !Number.isSafeInteger(value))
        ) {
          res
            .status(400)
            .json({ message: "Check price, cost, GST and validity." });
          return;
        }
        pricing[key] = value;
      }
    }
    const requested =
      req.body.integration ??
      (flags.badgeRequests !== undefined && !builtin
        ? flags.badgeRequests
          ? "verification"
          : current?.integration === "verification"
            ? "none"
            : current?.integration
        : current?.integration);
    const selected = configuration({
      code: nextCode,
      integration: requested,
      serviceType: req.body.serviceType ?? current?.serviceType,
      badgeRequests: flags.badgeRequests ?? current?.badgeRequests,
    });
    if (builtin && flags.badgeRequests && !current?.badgeRequests) {
      res
        .status(400)
        .json({
          message: "Choose a dedicated service for manual verification.",
        });
      return;
    }
    if (
      !selected ||
      (selected.integration === "verification" &&
        !(flags.badgeRequests ?? current?.badgeRequests)) ||
      (!builtin &&
        selected.integration !== "verification" &&
        (flags.badgeRequests ?? current?.badgeRequests))
    ) {
      res
        .status(400)
        .json({
          message: "Choose a compatible service integration and badge setting.",
        });
      return;
    }
    if (
      selected.serviceType === "third_party" &&
      !selected.entry &&
      isActive &&
      (flags.purchaseEnabled ?? current?.purchaseEnabled ?? true) &&
      !(flags.comingSoon ?? current?.comingSoon)
    ) {
      res
        .status(409)
        .json({
          message:
            "An enabled provider is required before selling this service.",
        });
      return;
    }
    const fields = {
      integration: selected.integration,
      serviceType: selected.serviceType,
      ...pricing,
      code: nextCode,
      ...flags,
      name,
      slug,
      displayOrder,
      isActive,
      description,
      image,
      icon,
    };
    const service = id
      ? await Service.findByIdAndUpdate(
          id,
          { $set: fields },
          { returnDocument: "after", runValidators: true },
        ).select("+costPaise")
      : await Service.create(fields);
    if (!service) {
      res.status(404).json({ success: false, message: "Service not found." });
      return;
    }
    res.status(id ? 200 : 201).json({
      success: true,
      service: { ...service.toObject(), builtIn: isBuiltIn(service.code) },
    });
  } catch (e) {
    if (e instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ success: false, message: e.message });
      return;
    }
    if ((e as { code?: number }).code === 11000) {
      res.status(409).json({
        success: false,
        message: (e as { keyPattern?: Record<string, number> }).keyPattern?.[
          "badgeRequests"
        ]
          ? "Another service already accepts badge requests. Disable that option there first."
          : "Service code or slug already in use.",
      });
      return;
    }
    throw e;
  }
};

export const deleteService: RequestHandler = async (req, res) => {
  const id = req.params["id"];
  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({ success: false, message: "Invalid service ID." });
    return;
  }
  res.status(409).json({
    message: "Service deletion is disabled. Deactivate the service instead.",
  });
};
