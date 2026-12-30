import {
  integration,
  integrationOptions,
  registeredAdapter,
  configuredServiceType,
  validBinding,
} from "../finance/paymentController.js";
import { Rules } from "../operations/models.js";
import type { RequestHandler } from "express";
import { validIcon } from "./serviceIcons.js";
import {
  publicOffers,
  publicReviewRates,
  safarCommercial,
} from "./publicOffers.js";
import Service, { visible } from "./Service.js";
import mongoose from "mongoose";
import { ROLES } from "../../constants/roles.js";
function adminService(s: InstanceType<typeof Service>) {
  const serviceType = configuredServiceType(s);
  return {
    ...s.toObject(),
    serviceType,
    integration: integration({
      code: s.code,
      serviceType,
      badgeRequests: s.badgeRequests,
      activationWorkflow: s.activationWorkflow,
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
        const { default: Plan } =
          await import("../safar-suraksha/SafarSurakshaPlan.js");
        const page = await comboPage(service);
        const candidates = await Plan.find({
          serviceCode: service.code,
          status: "active",
        })
          .select(
            "serviceId serviceCode status slug featured image media name tagline summary longDescription highlights benefits price validityDays",
          )
          .sort({ createdAt: 1 });
        const content = publicOffers(service, candidates, "mobile")[0];
        // Checkout still uses the combo service's identity, not the public
        // content document ID. Its existing commercial and activation logic stays intact.
        if (content && page.plans[0]) {
          const technical = page.plans[0];
          const publicContent = safarCommercial(service, content.toJSON());
          res.json({
            success: true,
            services: [
              {
                ...page,
                plans: [
                  {
                    ...publicContent,
                    _id: technical._id,
                    slug: technical.slug,
                    validityDays: technical.validityDays,
                    price: { ...publicContent.price, ...technical.price },
                  },
                ],
              },
            ],
          });
          return;
        }
        res.json({ success: true, services: [page] });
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
              const content = safarCommercial(service, plan.toJSON());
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
            const content = safarCommercial(service, plan.toJSON());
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
      ...(admin ? { integrationOptions } : {}),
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
      ? await Service.findById(id).select("+externalServiceId +costPaise")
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
    const existingAdapter = current && registeredAdapter(current.code);
    const adapter = registeredAdapter(nextCode);
    // The payment/ride routes use these stable identifiers; never rebind an
    // existing service to a different adapter or break a public service URL.
    if (
      current &&
      (existingAdapter || adapter) &&
      (current.code !== nextCode || (existingAdapter && current.slug !== slug))
    ) {
      res
        .status(409)
        .json({ message: "Keep the identity of an integrated service." });
      return;
    }
    if (!current && adapter && req.user?.role !== ROLES.ADMIN) {
      res.status(403).json({
        message: "Only an admin can configure a deployed integration.",
      });
      return;
    }
    if (!current && adapter && isActive) {
      res.status(400).json({
        message:
          "Create the integrated service inactive before connecting its activation record.",
      });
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
    if (current && current.code !== nextCode) {
      const { default: Plan } =
        await import("../safar-suraksha/SafarSurakshaPlan.js");
      if (
        await Plan.exists({
          $or: [{ serviceId: current._id }, { serviceCode: current.code }],
        })
      ) {
        res.status(409).json({
          message:
            "Existing public content references this service code. Keep the existing code.",
        });
        return;
      }
    }
    const pricing: Record<string, number> = {};
    {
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
      req.body.serviceType ?? (current && configuredServiceType(current));
    const externalServiceId =
      serviceType === "third_party"
        ? (req.body.externalServiceId ?? current?.externalServiceId ?? "")
        : "";
    if (
      !["third_party", "wahano", "combo"].includes(serviceType) ||
      (adapter && serviceType !== adapter.kind) ||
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
    const binding = {
      code: nextCode,
      serviceType,
      badgeRequests,
      ...(current && adapter
        ? { activationWorkflow: current.activationWorkflow }
        : {}),
    };
    const workflow = integration(binding);
    if (!validBinding(binding, req.body.integration)) {
      res
        .status(400)
        .json({ message: "Choose a supported integration for this service." });
      return;
    }
    if (
      !adapter &&
      serviceType === "third_party" &&
      req.body.purchaseEnabled === true &&
      !workflow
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
      (serviceType !== "third_party" || !!workflow);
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
      res.status(409).json({
        message:
          "This display order is already in use. Choose a different number.",
      });
      return;
    }
    let commercePlanId = current?.commercePlanId;
    const complete = [
      "pricePaise",
      "costPaise",
      "gstPercent",
      "validityDays",
    ].every((k) => pricing[k] != null);
    if (adapter && Object.keys(pricing).length && !complete) {
      res.status(400).json({ message: "Enter all commercial terms." });
      return;
    }
    if (adapter && workflow && complete && current && !commercePlanId) {
      if (adapter.workflow === "lawyered") {
        const { default: Plan } =
          await import("../safar-suraksha/SafarSurakshaPlan.js");
        const filter = {
          serviceCode: { $in: [current.code, null] },
          $or: [{ serviceId: current._id }, { serviceId: null }],
        };
        const active = await Plan.find({ ...filter, status: "active" })
          .select("_id")
          .limit(2);
        const candidates = active.length
          ? active
          : await Plan.find(filter).select("_id").limit(2);
        if (candidates.length > 1) {
          res
            .status(409)
            .json({
              message:
                "Multiple provider-linked plans; reconcile before saving. Existing links were not changed.",
            });
          return;
        }
        // The master may be configured before its first public content record.
        // Checkout still requires an active provider-linked plan.
        commercePlanId = candidates[0]?._id;
      } else {
        const { Plan } = await import("../reviews/models.js");
        const candidates = await Plan.find({ service: current._id })
          .select("_id active")
          .limit(2);
        if (candidates.length > 1) {
          res.status(409).json({
            message: "Multiple subscription records; reconcile before saving.",
          });
          return;
        }
        if (candidates[0] && !candidates[0].active) {
          res.status(409).json({
            message:
              "An inactive technical subscription record already exists. Reconcile its availability before saving; no duplicate created.",
          });
          return;
        }
        commercePlanId = candidates[0]?._id ?? current._id;
      }
    }
    const fields = {
      archived: false,
      ...(items ? { comboItems: items } : {}),
      serviceType,
      activationWorkflow: workflow,
      externalServiceId: externalServiceId.trim(),
      ...pricing,
      ...(commercePlanId ? { commercePlanId } : {}),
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
    // Provision only a missing technical subscription record, with a stable ID.
    // Existing plan records and purchase snapshots are never overwritten.
    if (workflow === "subscription" && commercePlanId && complete) {
      const { Plan } = await import("../reviews/models.js");
      if (!(await Plan.exists({ _id: commercePlanId, service: service._id })))
        await Plan.updateOne(
          { _id: commercePlanId, service: service._id },
          {
            $setOnInsert: {
              name: service.name,
              days: pricing.validityDays,
              pricePaise: pricing.pricePaise,
              costPaise: pricing.costPaise,
              gstPercent: pricing.gstPercent,
              active: true,
            },
          },
          { upsert: true, runValidators: true },
        );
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
