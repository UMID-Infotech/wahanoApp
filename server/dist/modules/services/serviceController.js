import { integration, integrationOptions, validBinding, } from "../finance/paymentController.js";
import { Rules } from "../operations/models.js";
import { validIcon } from "./serviceIcons.js";
import { publicOffers } from "./publicOffers.js";
import Service, { defaults, visible, serviceKind } from "./Service.js";
import mongoose from "mongoose";
const isBuiltIn = (code) => defaults.some((item) => item.code === code);
function adminService(s) {
    const serviceType = serviceKind(s.code, s.serviceType) ??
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
export const listServices = (admin = false) => async (req, res) => {
    if (!admin && req.query["channel"] === "mobile" && req.query["include"] === "plans") {
        const slug = req.query["slug"];
        if (typeof slug !== "string" || !slug.trim()) {
            res.status(400).json({ success: false, message: "Service slug required." });
            return;
        }
        const service = await Service.findOne({ ...visible(true), slug });
        if (!service) {
            res.json({ success: true, services: [] });
            return;
        }
        const { default: Plan } = await import("../safar-suraksha/SafarSurakshaPlan.js");
        const candidates = await Plan.find({
            status: "active",
            serviceCode: service.code === "SAFAR_SURAKSHA" ? { $in: [service.code, null] } : service.code,
        }).select("serviceId serviceCode status slug featured media.mobileVideo media.mobileThumbnail media.mobileBanner media.mobileCard image.hero image.card name tagline summary longDescription highlights benefits price validityDays")
            .sort({ featured: -1, createdAt: 1, _id: 1 });
        res.json({ success: true, services: [{
                    slug: service.slug, name: service.name, description: service.description,
                    image: service.image, comingSoon: service.comingSoon, purchaseEnabled: service.purchaseEnabled,
                    plans: publicOffers(service, candidates, "mobile").map(plan => plan.toJSON()),
                }] });
        return;
    }
    const services = await Service.find(admin ? {} : visible(req.query["channel"] === "mobile"))
        .select(admin ? "+costPaise +externalServiceId" : "-costPaise")
        .sort({
        displayOrder: 1,
        name: 1,
    });
    if (!admin && req.query["channel"] === "mobile" && req.query["include"] === "tutorials") {
        const { default: Plan } = await import("../safar-suraksha/SafarSurakshaPlan.js");
        const plans = await Plan.find({
            status: "active",
            "media.mobileVideo": { $type: "string", $ne: "" },
            "media.mobileThumbnail": { $type: "string", $ne: "" },
        }).select("serviceId serviceCode media.mobileVideo media.mobileThumbnail").lean();
        // Service.find above already applies mobile visibility and admin display order.
        const tutorials = services.flatMap((service) => {
            const plan = plans.find((p) => (p.serviceCode ?? "SAFAR_SURAKSHA") === service.code &&
                (p.serviceId == null || String(p.serviceId) === String(service._id)) &&
                p.media?.mobileVideo?.trim() && p.media.mobileThumbnail?.trim());
            if (!plan?.media)
                return [];
            return [{
                    id: String(service._id),
                    title: service.name,
                    imageUri: plan.media.mobileThumbnail?.trim(),
                    videoUrl: plan.media.mobileVideo?.trim(),
                }];
        });
        res.json({ success: true, tutorials });
        return;
    }
    if (!admin &&
        req.query["include"] === "plans" &&
        req.query["channel"] !== "mobile") {
        const { default: Plan } = await import("../safar-suraksha/SafarSurakshaPlan.js");
        const plans = await Plan.find({ status: "active" })
            .select("serviceId serviceCode status slug featured showOnHomepageSlider image media name tagline summary longDescription highlights benefits price validityDays ctas provider audience")
            .sort({ featured: -1, createdAt: 1 });
        res.json({
            success: true,
            services: services.map((service) => ({
                ...service.toObject(),
                plans: publicOffers(service, plans).map((plan) => plan.toJSON()),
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
export const saveService = async (req, res) => {
    const { id } = req.params;
    const { code, name, slug, displayOrder, isActive, description = "", image = "", icon = "", } = req.body ?? {};
    if ((id && !mongoose.isObjectIdOrHexString(id)) ||
        ![name, slug, description, image, icon].every((s) => typeof s === "string") ||
        ((!id || code !== undefined) && typeof code !== "string") ||
        typeof isActive !== "boolean" ||
        !Number.isSafeInteger(displayOrder)) {
        res
            .status(400)
            .json({ success: false, message: "Invalid service fields." });
        return;
    }
    try {
        const flags = {};
        for (const key of [
            "badgeRequests",
            "webVisible",
            "mobileVisible",
            "purchaseEnabled",
            "comingSoon",
        ]) {
            if (req.body[key] === undefined)
                continue;
            if (typeof req.body[key] !== "boolean") {
                res.status(400).json({ message: "Invalid availability." });
                return;
            }
            flags[key] = req.body[key];
        }
        const current = id
            ? await Service.findById(id).select("+externalServiceId")
            : null;
        if (id && !current) {
            res.status(404).json({ message: "Service not found." });
            return;
        }
        if (icon && icon !== current?.icon && !validIcon(icon)) {
            res.status(400).json({ message: "Enter a public HTTPS icon URL of up to 500 characters." });
            return;
        }
        const nextCode = (code ?? current?.code)?.trim();
        if (!nextCode || !/^[A-Z][A-Z0-9_]{1,59}$/.test(nextCode)) {
            res.status(400).json({ message: "Enter a valid service code." });
            return;
        }
        const builtin = current && isBuiltIn(current.code);
        if ((builtin && (current.slug !== slug || current.code !== nextCode)) ||
            (!builtin && isBuiltIn(nextCode))) {
            res
                .status(409)
                .json({ message: "This service code or URL is reserved." });
            return;
        }
        if (current &&
            nextCode !== current.code &&
            (await Rules.exists({ serviceCode: current.code }))) {
            res.status(409).json({
                message: "Business rules reference this code. Keep the existing code.",
            });
            return;
        }
        if (builtin &&
            ["pricePaise", "costPaise", "validityDays", "gstPercent"].some((k) => req.body[k] !== undefined)) {
            res.status(400).json({ message: "Select a plan to update its pricing." });
            return;
        }
        const pricing = {};
        if (!isBuiltIn(current?.code ?? code)) {
            for (const key of [
                "pricePaise",
                "costPaise",
                "gstPercent",
                "validityDays",
            ]) {
                const value = req.body[key];
                if (value === undefined)
                    continue;
                const max = key === "gstPercent"
                    ? 100
                    : key === "validityDays"
                        ? 36500
                        : 1000000000;
                if (!Number.isFinite(value) ||
                    value < (key === "validityDays" ? 1 : 0) ||
                    value > max ||
                    (key !== "gstPercent" && !Number.isSafeInteger(value))) {
                    res
                        .status(400)
                        .json({ message: "Check price, cost, GST and validity." });
                    return;
                }
                pricing[key] = value;
            }
        }
        const serviceType = req.body.serviceType ??
            (current && serviceKind(current.code, current.serviceType));
        const externalServiceId = serviceType === "third_party"
            ? (req.body.externalServiceId ?? current?.externalServiceId ?? "")
            : "";
        if (!["third_party", "wahano"].includes(serviceType) ||
            (builtin && serviceType !== serviceKind(current.code)) ||
            typeof externalServiceId !== "string" ||
            externalServiceId.trim().length > 100) {
            res.status(400).json({
                message: "Choose a valid service type and check the third-party service ID.",
            });
            return;
        }
        const badgeRequests = flags.badgeRequests ?? current?.badgeRequests ?? false;
        if (!validBinding({ code: nextCode, serviceType, badgeRequests }, req.body.integration)) {
            res
                .status(400)
                .json({ message: "Choose a supported integration for this service." });
            return;
        }
        if (!builtin &&
            serviceType === "third_party" &&
            (req.body.purchaseEnabled ?? current?.purchaseEnabled ?? false) &&
            !integration({ code: nextCode, serviceType })) {
            res.status(400).json({
                message: "New purchases require an enabled third-party integration.",
            });
            return;
        }
        if (!current &&
            serviceType === "third_party" &&
            flags.purchaseEnabled === undefined)
            flags.purchaseEnabled = false;
        const fields = {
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
            icon: req.body.icon === undefined ? current?.icon ?? "" : icon,
        };
        const service = id
            ? await Service.findByIdAndUpdate(id, { $set: fields }, { returnDocument: "after", runValidators: true }).select("+costPaise +externalServiceId")
            : await Service.create(fields);
        if (!service) {
            res.status(404).json({ success: false, message: "Service not found." });
            return;
        }
        res.status(id ? 200 : 201).json({
            success: true,
            service: adminService(service),
        });
    }
    catch (e) {
        if (e instanceof mongoose.Error.ValidationError) {
            res.status(400).json({ success: false, message: e.message });
            return;
        }
        if (e.code === 11000) {
            res.status(409).json({
                success: false,
                message: e.keyPattern?.["badgeRequests"]
                    ? "Another service already accepts badge requests. Disable that option there first."
                    : "Service code or slug already in use.",
            });
            return;
        }
        throw e;
    }
};
export const deleteService = async (req, res) => {
    const id = req.params["id"];
    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ success: false, message: "Invalid service ID." });
        return;
    }
    res.status(409).json({
        message: "Service deletion is disabled. Deactivate the service instead.",
    });
};
//# sourceMappingURL=serviceController.js.map