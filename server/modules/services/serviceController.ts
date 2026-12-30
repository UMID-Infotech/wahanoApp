import {
  integration,
  integrationOptions,
  validBinding,
} from "../finance/paymentController.js";
import { Rules } from "../operations/models.js";
import type { RequestHandler } from "express";
import { validIcon } from "./serviceIcons.js";
import { publicOffers, publicReviewRates } from "./publicOffers.js";
import Service, { defaults, visible, serviceKind } from "./Service.js";
import mongoose from "mongoose";
import { ROLES } from "../../constants/roles.js";
const isBuiltIn = (code: string) => defaults.some((item) => item.code === code);
function adminService(s: InstanceType<typeof Service>) {
  const serviceType =
    serviceKind(s.code, s.serviceType) ??
    (s.badgeRequests ? "wahano" : undefined);
  return {
    ...s.toObject(),
    serviceType,
    builtIn: isBuiltIn(s.code),
    integration: integration({
      code: s.code,
      serviceType,
      badgeRequests: s.badgeRequests,
    }),
  };
}
export const listServices =
  (admin = false): RequestHandler =>
  async (req, res) => {
    if (
      !admin &&
      req.query["channel"] === "mobile" &&
      req.query["include"] === "plans"
    ) {
      const slug = req.query["slug"];
      if (typeof slug !== "string" || !slug.trim()) {
        res
          .status(400)
          .json({ success: false, message: "Service slug required." });
        return;
      }
      const service = await Service.findOne({ ...visible(true), slug }).select(
        "+costPaise",
      );
      if (!service) {
        res.json({ success: true, services: [] });
        return;
      }
      if (service.serviceType === "combo") {
        const { comboPage } = await import("./combo.js");
        res.json({ success: true, services: [await comboPage(service)] });
        return;
      }
      const { default: Plan } =
        await import("../safar-suraksha/SafarSurakshaPlan.js");
      const reviewRates =
        service.code === "REVIEW_RATING"
          ? await (
              await import("../reviews/models.js")
            ).Plan.find({ service: service._id, active: true })
              .select("service name days pricePaise gstPercent active")
              .sort({ days: 1 })
              .lean()
          : [];
      const candidates = await Plan.find({
        status: "active",
        serviceCode:
          service.code === "SAFAR_SURAKSHA"
            ? { $in: [service.code, null] }
            : service.code,
      })
        .select(
          "serviceId serviceCode status slug featured media.mobileVideo media.mobileThumbnail media.mobileBanner media.mobileCard image.hero image.card name tagline summary longDescription highlights benefits price validityDays",
        )
        .sort({ featured: -1, createdAt: 1, _id: 1 });
      res.json({
        success: true,
        services: [
          {
            code: service.code,
            slug: service.slug,
            name: service.name,
            description: service.description,
            image: service.image,
            comingSoon: service.comingSoon,
            purchaseEnabled: service.purchaseEnabled,
            reviewPlans: publicReviewRates(service, reviewRates, "mobile"),
            plans: publicOffers(service, candidates, "mobile").map((plan) => {
              const content = plan.toJSON();
              // Older apps must not display a stale generic content price as a subscription offer.
              return service.code === "REVIEW_RATING"
                ? {
                    ...content,
                    price: { ...content.price, isPlaceholder: true },
                  }
                : content;
            }),
          },
        ],
      });
      return;
    }
    const services = await Service.find(
      admin
        ? { archived: { $ne: true } }
        : visible(req.query["channel"] === "mobile"),
    )
      .select(admin ? "+costPaise +externalServiceId" : "-costPaise")
      .sort({
        displayOrder: 1,
        name: 1,
      });
    if (
      !admin &&
      req.query["channel"] === "mobile" &&
      req.query["include"] === "tutorials"
    ) {
      const { default: Plan } =
        await import("../safar-suraksha/SafarSurakshaPlan.js");
      const plans = await Plan.find({
        status: "active",
        "media.mobileVideo": { $type: "string", $ne: "" },
        "media.mobileThumbnail": { $type: "string", $ne: "" },
      })
        .select("serviceId serviceCode media.mobileVideo media.mobileThumbnail")
        .lean();

      // Service.find above already applies mobile visibility and admin display order.
      const tutorials = services.flatMap((service) => {
        const plan = plans.find(
          (p) =>
            (p.serviceCode ?? "SAFAR_SURAKSHA") === service.code &&
            (p.serviceId == null ||
              String(p.serviceId) === String(service._id)) &&
            p.media?.mobileVideo?.trim() &&
            p.media.mobileThumbnail?.trim(),
        );
        if (!plan?.media) return [];
        return [
          {
            id: String(service._id),
            title: service.name,
            imageUri: plan.media.mobileThumbnail?.trim(),
            videoUrl: plan.media.mobileVideo?.trim(),
          },
        ];
      });
      res.json({ success: true, tutorials });
      return;
    }
    if (
      !admin &&
      req.query["include"] === "plans" &&
      req.query["channel"] !== "mobile"
    ) {
      const { default: Plan } =
        await import("../safar-suraksha/SafarSurakshaPlan.js");
      const plans = await Plan.find({ status: "active" })
        .select(
          "serviceId serviceCode status slug featured showOnHomepageSlider image media name tagline summary longDescription highlights benefits price validityDays ctas provider audience",
        )
        .sort({ featured: -1, createdAt: 1 });
      const reviewService = services.find(
        (service) => service.code === "REVIEW_RATING",
      );
      const reviewRates = reviewService
        ? await (
            await import("../reviews/models.js")
          ).Plan.find({ service: reviewService._id, active: true })
            .select("service name days pricePaise gstPercent active")
            .sort({ days: 1 })
            .lean()
        : [];
      res.json({
        success: true,
        services: services.map((service) => ({
          ...service.toObject(),
          reviewPlans: publicReviewRates(service, reviewRates, "web"),
          plans: publicOffers(service, plans).map((plan) => {
            const content = plan.toJSON();
            return service.code === "REVIEW_RATING"
              ? { ...content, price: { ...content.price, isPlaceholder: true } }
              : content;
          }),
        })),
      });
      return;
    }
    res.json({
      success: true,
      ...(admin
        ? {
            integrationOptions,
            builtInTemplates:
              req.user?.role === ROLES.ADMIN
                ? defaults
                    .filter(
                      (template) =>
                        !services.some((s) => s.code === template.code),
                    )
                    .map(({ code, slug, name, displayOrder }) => ({
                      code,
                      slug,
                      name,
                      displayOrder,
                      serviceType: serviceKind(code),
                      integration: integration({ code }),
                    }))
                : [],
          }
        : {}),
      services: admin ? services.map(adminService) : services,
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
    !Number.isSafeInteger(displayOrder) ||
    displayOrder < 0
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
    const current = id
      ? await Service.findById(id).select("+externalServiceId")
      : null;
    if (id && (!current || current.archived)) {
      res.status(404).json({ message: "Service not found." });
      return;
    }
    const version = req.body.updatedAt;
    if (
      current &&
      version !== undefined &&
      (typeof version !== "string" ||
        current.updatedAt?.toISOString() !== version)
    ) {
      res
        .status(409)
        .json({ message: "Service changed. Reload before saving." });
      return;
    }
    if (icon && icon !== current?.icon && !validIcon(icon)) {
      res.status(400).json({
        message: "Enter a public HTTPS icon URL of up to 500 characters.",
      });
      return;
    }
    const nextCode = (code ?? current?.code)?.trim();
    if (!nextCode || !/^[A-Z][A-Z0-9_]{1,59}$/.test(nextCode)) {
      res.status(400).json({ message: "Enter a valid service code." });
      return;
    }
    const template = defaults.find((item) => item.code === nextCode);
    const templateCode = req.body.templateCode;
    const creatingBuiltIn = !current && !!template && templateCode === nextCode;
    if (
      templateCode !== undefined &&
      (!creatingBuiltIn || req.user?.role !== ROLES.ADMIN)
    ) {
      res.status(req.user?.role !== ROLES.ADMIN ? 403 : 400).json({
        message:
          "Only the owner admin can explicitly add a missing built-in service.",
      });
      return;
    }
    const builtin = (current && isBuiltIn(current.code)) || creatingBuiltIn;
    if (
      (current &&
        builtin &&
        (current.slug !== slug || current.code !== nextCode)) ||
      (!builtin && isBuiltIn(nextCode)) ||
      (creatingBuiltIn && slug !== template?.slug)
    ) {
      res
        .status(409)
        .json({ message: "This service code or URL is reserved." });
      return;
    }
    if (creatingBuiltIn) {
      if (isActive || flags.purchaseEnabled === true) {
        res.status(400).json({
          message:
            "Create the built-in service inactive with purchases disabled; activate it separately.",
        });
        return;
      }
      flags.purchaseEnabled = false;
      flags.webVisible ??= false;
      flags.mobileVisible ??= false;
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
    if (!builtin) {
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
    const serviceType =
      req.body.serviceType ??
      (current && serviceKind(current.code, current.serviceType));
    const externalServiceId =
      serviceType === "third_party"
        ? (req.body.externalServiceId ?? current?.externalServiceId ?? "")
        : "";
    if (
      !["third_party", "wahano", "combo"].includes(serviceType) ||
      (builtin && serviceType !== serviceKind(nextCode)) ||
      typeof externalServiceId !== "string" ||
      externalServiceId.trim().length > 100
    ) {
      res.status(400).json({
        message:
          "Choose a valid service type and check the third-party service ID.",
      });
      return;
    }
    const badgeRequests =
      flags.badgeRequests ?? current?.badgeRequests ?? false;
    if (
      (creatingBuiltIn &&
        req.body.integration !==
          integration({ code: nextCode, serviceType })) ||
      !validBinding(
        { code: nextCode, serviceType, badgeRequests },
        req.body.integration,
      )
    ) {
      res
        .status(400)
        .json({ message: "Choose a supported integration for this service." });
      return;
    }
    if (
      !builtin &&
      serviceType === "third_party" &&
      req.body.purchaseEnabled === true &&
      !integration({ code: nextCode, serviceType })
    ) {
      res.status(400).json({
        message: "New purchases require an enabled third-party integration.",
      });
      return;
    }
    // Retain the stored flag for existing checkout clients. Availability controls sales.
    flags.purchaseEnabled =
      isActive &&
      !(flags.comingSoon ?? current?.comingSoon) &&
      (serviceType !== "third_party" ||
        !!integration({ code: nextCode, serviceType }));
    if (
      current &&
      (current.serviceType === "combo") !== (serviceType === "combo")
    ) {
      res.status(400).json({
        message: "Create a new service to change between individual and combo.",
      });
      return;
    }
    const items =
      serviceType === "combo"
        ? (req.body.comboItems ?? current?.comboItems)
        : undefined;
    if (serviceType === "combo") {
      const { resolveItems } = await import("./combo.js");
      try {
        await resolveItems(items, false);
      } catch (e) {
        res
          .status(400)
          .json({ message: e instanceof Error ? e.message : "Invalid combo." });
        return;
      }
    }
    if (
      await Service.exists({
        displayOrder,
        archived: { $ne: true },
        ...(id ? { _id: { $ne: id } } : {}),
      })
    ) {
      res
        .status(409)
        .json({
          message:
            "This display order is already in use. Choose a different number.",
        });
      return;
    }
    const fields = {
      archived: false,
      ...(items ? { comboItems: items } : {}),
      serviceType,
      externalServiceId: externalServiceId.trim(),
      ...pricing,
      code: nextCode,
      ...flags,
      name,
      slug,
      displayOrder,
      isActive,
      description,
      image,
      icon: req.body.icon === undefined ? (current?.icon ?? "") : icon,
    };
    const service = id
      ? await Service.findOneAndUpdate(
          {
            _id: id,
            archived: { $ne: true },
            ...(version === undefined ? {} : { updatedAt: new Date(version) }),
          },
          { $set: fields },
          { returnDocument: "after", runValidators: true },
        ).select("+costPaise +externalServiceId")
      : await Service.create(fields);
    if (!service) {
      res.status(version === undefined ? 404 : 409).json({
        success: false,
        message: "Service changed or unavailable. Reload before saving.",
      });
      return;
    }
    res.status(id ? 200 : 201).json({
      success: true,
      service: adminService(service),
    });
  } catch (e) {
    if (e instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ success: false, message: e.message });
      return;
    }
    if ((e as { code?: number }).code === 11000) {
      res.status(409).json({
        success: false,
        message: (e as { keyPattern?: Record<string, number> }).keyPattern
          ?.displayOrder
          ? "This display order is already in use. Choose a different number."
          : (e as { keyPattern?: Record<string, number> }).keyPattern?.[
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
  if (req.user?.role !== ROLES.ADMIN) {
    res.status(403).json({ message: "Only an admin can delete services." });
    return;
  }
  const item = await Service.findById(id).select("code updatedAt archived");
  if (!item || item.archived) {
    res.status(404).json({ message: "Service unavailable." });
    return;
  }
  if (isBuiltIn(item.code)) {
    res.status(409).json({ message: "Deactivate built-in services instead." });
    return;
  }
  if (req.query.confirm !== item.code) {
    res.status(400).json({ message: "Confirm the service before deleting." });
    return;
  }
  if (
    await Service.exists({
      archived: { $ne: true },
      "comboItems.serviceId": id,
    })
  ) {
    res
      .status(409)
      .json({ message: "Remove this service from its combos first." });
    return;
  }
  const result = await Service.updateOne(
    { _id: id, updatedAt: item.updatedAt, archived: { $ne: true } },
    {
      $set: {
        archived: true,
        isActive: false,
        purchaseEnabled: false,
        webVisible: false,
        mobileVisible: false,
        badgeRequests: false,
      },
    },
  );
  if (!result.modifiedCount) {
    res
      .status(409)
      .json({ message: "Service changed. Refresh and try again." });
    return;
  }
  res.json({ success: true });
};
