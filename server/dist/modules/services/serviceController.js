import { DriverBadge } from "../drivers/badgeModel.js";
import Coupon from "../coupons/Coupon.js";
import Faq from "../faqs/Faq.js";
import { Banner, Content, Complaint, Rules } from "../operations/models.js";
import { Payment, Request as PaymentRequest } from "../finance/models.js";
import { Plan } from "../reviews/models.js";
import Service, { defaults, visible } from "./Service.js";
import mongoose from "mongoose";
const isBuiltIn = (code) => defaults.some((item) => item.code === code);
export const listServices = (admin = false) => async (req, res) => {
    const services = await Service.find(admin ? {} : visible(req.query["channel"] === "mobile"))
        .select(admin ? "+costPaise" : "-costPaise")
        .sort({
        displayOrder: 1,
        name: 1,
    });
    res.json({
        success: true,
        services: admin
            ? services.map((s) => ({ ...s.toObject(), builtIn: isBuiltIn(s.code) }))
            : services,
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
        const current = id ? await Service.findById(id) : null;
        const nextCode = code ?? current?.code;
        const builtin = current && isBuiltIn(current.code);
        if ((builtin &&
            (current.slug !== slug ||
                current.code !== nextCode ||
                flags["badgeRequests"])) ||
            (!builtin && isBuiltIn(nextCode))) {
            res
                .status(409)
                .json({ message: "Built-in service codes and URLs are protected." });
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
        const fields = {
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
            ? await Service.findByIdAndUpdate(id, { $set: fields }, { returnDocument: "after", runValidators: true }).select("+costPaise")
            : await Service.create(fields);
        if (!service) {
            res.status(404).json({ success: false, message: "Service not found." });
            return;
        }
        res.status(id ? 200 : 201).json({
            success: true,
            service: { ...service.toObject(), builtIn: isBuiltIn(service.code) },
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
    const service = await Service.findById(id);
    if (!service) {
        res.status(404).json({ success: false, message: "Service not found." });
        return;
    }
    if (isBuiltIn(service.code)) {
        res.status(409).json({
            success: false,
            message: "Built-in services can be deactivated instead of deleted.",
        });
        return;
    }
    if (await Faq.exists({ serviceId: service._id })) {
        res.status(409).json({
            success: false,
            message: "This service has linked FAQs. Reassign them in FAQs or deactivate the service.",
        });
        return;
    }
    const ref = { service: service._id };
    if ((await Promise.all([
        Coupon.exists({ serviceIds: service._id }),
        Banner.exists(ref),
        Content.exists(ref),
        Complaint.exists(ref),
        DriverBadge.exists({ "history.service": service._id }),
        Payment.exists(ref),
        PaymentRequest.exists(ref),
        Plan.exists(ref),
        Rules.exists({ serviceCode: service.code }),
    ])).some(Boolean)) {
        res.status(409).json({
            message: "Linked records exist. Deactivate this service instead.",
        });
        return;
    }
    const result = await Service.deleteOne({ _id: service._id });
    if (!result.deletedCount) {
        res.status(404).json({ success: false, message: "Service not found." });
        return;
    }
    res.json({ success: true });
};
//# sourceMappingURL=serviceController.js.map