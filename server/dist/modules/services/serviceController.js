import Faq from "../faqs/Faq.js";
import Service, { defaults } from "./Service.js";
import mongoose from "mongoose";
const isBuiltIn = (code) => defaults.some((item) => item.code === code);
export const listServices = (admin = false) => async (_req, res) => {
    const services = await Service.find(admin ? {} : { isActive: true }).sort({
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
        (!id && typeof code !== "string") ||
        typeof isActive !== "boolean" ||
        !Number.isSafeInteger(displayOrder)) {
        res
            .status(400)
            .json({ success: false, message: "Invalid service fields." });
        return;
    }
    try {
        const fields = {
            name,
            slug,
            displayOrder,
            isActive,
            description,
            image,
            icon,
        };
        const service = id
            ? await Service.findByIdAndUpdate(id, { $set: fields }, { returnDocument: "after", runValidators: true })
            : await Service.create({ ...fields, code });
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
                message: "Service code or slug already in use.",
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
    const result = await Service.deleteOne({ _id: service._id });
    if (!result.deletedCount) {
        res.status(404).json({ success: false, message: "Service not found." });
        return;
    }
    res.json({ success: true });
};
//# sourceMappingURL=serviceController.js.map