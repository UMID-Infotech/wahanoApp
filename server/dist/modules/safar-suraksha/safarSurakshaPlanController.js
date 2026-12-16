import { safarAvailability } from "../services/Service.js";
import mongoose from "mongoose";
import SafarSurakshaPlan, { PLAN_ICONS, PLAN_LIMITS, PLAN_SLUG_PATTERN, PLAN_STATUSES, RESERVED_PLAN_SLUGS, calculateTotalWithGst, } from "./SafarSurakshaPlan.js";
import { ImageKitConfigError, deleteImage, isImageKitConfigured, uploadImage, } from "../../integrations/imagekit/imagekitService.js";
const IMAGEKIT_FOLDER = "/vahano/safar-suraksha/plans";
class ValidationError extends Error {
}
const slugify = (text, maxLength = 60) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
const generateUniqueSlug = async (name) => {
    const base = slugify(name) || "plan";
    let candidate = RESERVED_PLAN_SLUGS.includes(base) ? `${base}-plan` : base;
    let counter = 2;
    while (await SafarSurakshaPlan.exists({ slug: candidate })) {
        candidate = `${base}-${counter}`;
        counter += 1;
    }
    return candidate;
};
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
// Reads the GST percentage (0-100). A blank value means "no GST" (0).
const readGstPercent = (value) => {
    if (value === undefined || value === null || value === "")
        return 0;
    const gstPercent = Number(value);
    if (!Number.isFinite(gstPercent) ||
        gstPercent < PLAN_LIMITS.GST_MIN ||
        gstPercent > PLAN_LIMITS.GST_MAX) {
        throw new ValidationError(`GST must be a number between ${PLAN_LIMITS.GST_MIN} and ${PLAN_LIMITS.GST_MAX}.`);
    }
    return gstPercent;
};
// Reads { hinglish, hi, en } and makes sure all three are filled in.
const readLocalized = (value, label, max) => {
    const record = asRecord(value);
    const result = {
        hinglish: readString(record["hinglish"]),
        hi: readString(record["hi"]),
        en: readString(record["en"]),
    };
    const languages = [
        ["hinglish", "Hinglish"],
        ["hi", "Hindi"],
        ["en", "English"],
    ];
    for (const [key, languageName] of languages) {
        if (!result[key]) {
            throw new ValidationError(`${label} (${languageName}) is required.`);
        }
        if (result[key].length > max) {
            throw new ValidationError(`${label} (${languageName}) must be ${max} characters or less.`);
        }
    }
    return result;
};
// Pulls the uploaded files out of req.files (multer "fields" mode)
const readUploadedFiles = (req) => {
    const files = req.files;
    const record = asRecord(files);
    const first = (key) => {
        const list = record[key];
        return Array.isArray(list)
            ? list[0]
            : undefined;
    };
    return { cardImage: first("cardImage"), heroImage: first("heroImage") };
};
const readHighlights = (value) => {
    if (!Array.isArray(value)) {
        throw new ValidationError("Please add at least one highlight.");
    }
    if (value.length < PLAN_LIMITS.HIGHLIGHTS_MIN ||
        value.length > PLAN_LIMITS.HIGHLIGHTS_MAX) {
        throw new ValidationError(`A plan needs ${PLAN_LIMITS.HIGHLIGHTS_MIN} to ${PLAN_LIMITS.HIGHLIGHTS_MAX} highlights.`);
    }
    return value.map((item, index) => {
        const record = asRecord(item);
        const icon = readString(record["icon"]);
        if (!PLAN_ICONS.includes(icon)) {
            throw new ValidationError(`Highlight ${index + 1}: please choose a valid icon.`);
        }
        return {
            icon: icon,
            text: readLocalized(record["text"], `Highlight ${index + 1}`, PLAN_LIMITS.HIGHLIGHT_TEXT_MAX),
        };
    });
};
const readBenefits = (value) => {
    if (value === undefined || value === null)
        return [];
    if (!Array.isArray(value)) {
        throw new ValidationError("Invalid benefits.");
    }
    if (value.length > PLAN_LIMITS.BENEFITS_MAX) {
        throw new ValidationError(`A plan can have at most ${PLAN_LIMITS.BENEFITS_MAX} benefits.`);
    }
    const usedIds = new Set();
    return value.map((item, index) => {
        const record = asRecord(item);
        const title = readLocalized(record["title"], `Benefit ${index + 1}`, PLAN_LIMITS.BENEFIT_TITLE_MAX);
        // Benefit id comes from the English title; made unique inside this plan
        const base = slugify(title.en) || `benefit-${index + 1}`;
        let id = base;
        let counter = 2;
        while (usedIds.has(id)) {
            id = `${base}-${counter}`;
            counter += 1;
        }
        usedIds.add(id);
        return { id, title };
    });
};
// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------
// GET /api/safar-suraksha/plans   (public — only "active" plans, featured first)
export const getPublicSafarSurakshaPlans = async (_req, res) => {
    try {
        const availability = await safarAvailability();
        if (!availability) {
            res.json({ success: true, plans: [] });
            return;
        }
        const plans = await SafarSurakshaPlan.find({ status: "active" })
            .select("-price.period")
            .sort({
            featured: -1,
            createdAt: 1,
        });
        res.status(200).json({
            success: true,
            plans: plans.map((plan) => ({ ...plan.toJSON(), ...availability })),
        });
    }
    catch (error) {
        console.error("Get Safar Suraksha plans error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// GET /api/safar-suraksha/plans/:slug   (public — plan detail page)
export const getSafarSurakshaPlanBySlug = async (req, res) => {
    try {
        const slug = readString(req.params["slug"]).toLowerCase();
        const availability = await safarAvailability();
        const plan = availability && slug
            ? await SafarSurakshaPlan.findOne({ slug, status: "active" }).select("-price.period")
            : null;
        if (!plan) {
            res.status(404).json({
                success: false,
                message: "Plan not found.",
            });
            return;
        }
        res.status(200).json({
            success: true,
            plan: { ...plan.toJSON(), ...availability },
        });
    }
    catch (error) {
        console.error("Get Safar Suraksha plan error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------
// GET /api/admin/safar-suraksha/plans   (admin — all plans, including inactive)
export const getAdminSafarSurakshaPlans = async (_req, res) => {
    try {
        const plans = await SafarSurakshaPlan.find()
            .select("+purchaseCostPaise")
            .sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            plans,
        });
    }
    catch (error) {
        console.error("Get admin Safar Suraksha plans error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// POST /api/admin/safar-suraksha/plans
// multipart/form-data: "data" = JSON string, "cardImage" = image (required), "heroImage" = image (optional)
export const createSafarSurakshaPlan = async (req, res) => {
    const uploadedFileIds = [];
    try {
        // ---- 1. Read + validate the text fields ----
        let body;
        try {
            body = asRecord(JSON.parse(readString(req.body?.["data"])));
        }
        catch {
            throw new ValidationError("Invalid form data.");
        }
        const providerName = readString(asRecord(body["provider"])["name"]);
        if (!providerName || providerName.length > PLAN_LIMITS.PROVIDER_MAX) {
            throw new ValidationError(`Provider name is required (max ${PLAN_LIMITS.PROVIDER_MAX} characters).`);
        }
        const name = readLocalized(body["name"], "Name", PLAN_LIMITS.NAME_MAX);
        const tagline = readLocalized(body["tagline"], "Tagline", PLAN_LIMITS.TAGLINE_MAX);
        const audience = readLocalized(body["audience"], "Audience", PLAN_LIMITS.AUDIENCE_MAX);
        const summary = readLocalized(body["summary"], "Summary", PLAN_LIMITS.SUMMARY_MAX);
        const status = readString(body["status"]) || "active";
        if (!PLAN_STATUSES.includes(status)) {
            throw new ValidationError("Please choose a valid status.");
        }
        const featured = body["featured"] === true;
        const priceRecord = asRecord(body["price"]);
        const amount = Number(priceRecord["amount"]);
        const cost = body["purchaseCostPaise"], days = body["validityDays"];
        if (cost !== undefined &&
            (typeof cost !== "number" ||
                !Number.isSafeInteger(cost) ||
                cost < 0 ||
                cost > PLAN_LIMITS.PRICE_MAX * 100))
            throw new ValidationError("Invalid purchase cost.");
        if (days !== undefined &&
            (typeof days !== "number" ||
                !Number.isSafeInteger(days) ||
                days < 1 ||
                days > 36500))
            throw new ValidationError("Validity must be 1–36500 days.");
        if (priceRecord["amount"] === "" ||
            priceRecord["amount"] === null ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            amount > PLAN_LIMITS.PRICE_MAX) {
            throw new ValidationError("Please enter a valid price.");
        }
        const gstPercent = readGstPercent(priceRecord["gstPercent"]);
        const highlights = readHighlights(body["highlights"]);
        const benefits = readBenefits(body["benefits"]);
        const ctaRecord = asRecord(body["ctas"]);
        const exploreLabel = readLocalized(asRecord(ctaRecord["explore"])["label"], "Explore button label", PLAN_LIMITS.CTA_LABEL_MAX);
        const purchaseLabel = readLocalized(asRecord(ctaRecord["purchase"])["label"], "Purchase button label", PLAN_LIMITS.CTA_LABEL_MAX);
        const providedSlug = readString(body["slug"]).toLowerCase();
        if (providedSlug) {
            if (providedSlug.length > PLAN_LIMITS.SLUG_MAX ||
                !PLAN_SLUG_PATTERN.test(providedSlug)) {
                throw new ValidationError("Slug may only contain lowercase letters, numbers and hyphens.");
            }
            if (RESERVED_PLAN_SLUGS.includes(providedSlug)) {
                throw new ValidationError("This slug is reserved. Please choose another one.");
            }
        }
        const { cardImage, heroImage } = readUploadedFiles(req);
        if (!cardImage) {
            throw new ValidationError("Card image is required.");
        }
        if (!isImageKitConfigured()) {
            throw new ImageKitConfigError();
        }
        // ---- 2. Make sure the slug is free (before uploading anything) ----
        if (providedSlug &&
            (await SafarSurakshaPlan.exists({ slug: providedSlug }))) {
            res.status(409).json({
                success: false,
                message: "A plan with this slug already exists.",
            });
            return;
        }
        const slug = providedSlug || (await generateUniqueSlug(name.en));
        // ---- 3. Upload the images to ImageKit ----
        const uploadOne = async (file, label) => {
            const uploaded = await uploadImage({
                buffer: file.buffer,
                fileName: `${slug}-${label}-${file.originalname}`.replace(/[^a-zA-Z0-9._-]/g, "-"),
                mimeType: file.mimetype,
                folder: IMAGEKIT_FOLDER,
            });
            uploadedFileIds.push(uploaded.fileId);
            return uploaded;
        };
        const card = await uploadOne(cardImage, "card");
        const hero = heroImage ? await uploadOne(heroImage, "hero") : null;
        // ---- 4. Save to MongoDB ----
        const plan = await SafarSurakshaPlan.create({
            slug,
            ...(cost !== undefined ? { purchaseCostPaise: cost } : {}),
            validityDays: days ?? 365,
            status: status,
            featured,
            provider: { name: providerName },
            name,
            tagline,
            audience,
            summary,
            image: {
                card: card.url,
                hero: hero?.url ?? "",
                cardFileId: card.fileId,
                ...(hero ? { heroFileId: hero.fileId } : {}),
            },
            price: {
                amount,
                gstPercent,
                totalAmount: calculateTotalWithGst(amount, gstPercent),
                currency: "INR",
                isPlaceholder: priceRecord["isPlaceholder"] === true,
            },
            highlights,
            benefits,
            ctas: {
                explore: { label: exploreLabel },
                purchase: { label: purchaseLabel },
            },
        });
        res.status(201).json({
            success: true,
            message: "Plan created successfully.",
            plan,
        });
    }
    catch (error) {
        // Don't leave orphan images in ImageKit if saving to the database failed
        for (const fileId of uploadedFileIds) {
            await deleteImage(fileId).catch((cleanupError) => {
                console.error("Could not clean up uploaded image:", cleanupError);
            });
        }
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (error instanceof ImageKitConfigError) {
            console.error(error.message);
            res.status(500).json({
                success: false,
                message: "Image storage is not configured on the server.",
            });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "A plan with this slug already exists.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid plan data.",
            });
            return;
        }
        console.error("Create Safar Suraksha plan error:", error);
        res.status(500).json({
            success: false,
            message: uploadedFileIds.length > 0
                ? "Internal server error."
                : "Image upload or save failed.",
        });
    }
};
// GET /api/admin/safar-suraksha/plans/:id   (admin — one plan, used to pre-fill the edit form)
export const getAdminSafarSurakshaPlanById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid plan id.",
            });
            return;
        }
        const plan = await SafarSurakshaPlan.findById(id).select("+purchaseCostPaise");
        if (!plan) {
            res.status(404).json({
                success: false,
                message: "Plan not found.",
            });
            return;
        }
        res.status(200).json({
            success: true,
            plan,
        });
    }
    catch (error) {
        console.error("Get admin Safar Suraksha plan error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PUT /api/admin/safar-suraksha/plans/:id   (:id is the MongoDB _id)
// multipart/form-data: "data" = JSON string (same fields as create, plus optional "removeHero"),
// "cardImage" = image (optional — only to replace), "heroImage" = image (optional — only to replace)
export const updateSafarSurakshaPlan = async (req, res) => {
    const uploadedFileIds = []; // new images — removed again if saving fails
    const replacedFileIds = []; // old images — removed after saving succeeds
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            throw new ValidationError("Invalid plan id.");
        }
        const plan = await SafarSurakshaPlan.findById(id).select("+purchaseCostPaise");
        if (!plan) {
            res.status(404).json({
                success: false,
                message: "Plan not found.",
            });
            return;
        }
        // ---- 1. Read + validate the text fields (same rules as create) ----
        let body;
        try {
            body = asRecord(JSON.parse(readString(req.body?.["data"])));
        }
        catch {
            throw new ValidationError("Invalid form data.");
        }
        const providerName = readString(asRecord(body["provider"])["name"]);
        if (!providerName || providerName.length > PLAN_LIMITS.PROVIDER_MAX) {
            throw new ValidationError(`Provider name is required (max ${PLAN_LIMITS.PROVIDER_MAX} characters).`);
        }
        const name = readLocalized(body["name"], "Name", PLAN_LIMITS.NAME_MAX);
        const tagline = readLocalized(body["tagline"], "Tagline", PLAN_LIMITS.TAGLINE_MAX);
        const audience = readLocalized(body["audience"], "Audience", PLAN_LIMITS.AUDIENCE_MAX);
        const summary = readLocalized(body["summary"], "Summary", PLAN_LIMITS.SUMMARY_MAX);
        const status = readString(body["status"]) || plan.status;
        if (!PLAN_STATUSES.includes(status)) {
            throw new ValidationError("Please choose a valid status.");
        }
        const featured = body["featured"] === true;
        const priceRecord = asRecord(body["price"]);
        const amount = Number(priceRecord["amount"]);
        const cost = body["purchaseCostPaise"], days = body["validityDays"];
        if (cost !== undefined &&
            (typeof cost !== "number" ||
                !Number.isSafeInteger(cost) ||
                cost < 0 ||
                cost > PLAN_LIMITS.PRICE_MAX * 100))
            throw new ValidationError("Invalid purchase cost.");
        if (days !== undefined &&
            (typeof days !== "number" ||
                !Number.isSafeInteger(days) ||
                days < 1 ||
                days > 36500))
            throw new ValidationError("Validity must be 1–36500 days.");
        if (priceRecord["amount"] === "" ||
            priceRecord["amount"] === null ||
            !Number.isFinite(amount) ||
            amount < 0 ||
            amount > PLAN_LIMITS.PRICE_MAX) {
            throw new ValidationError("Please enter a valid price.");
        }
        const gstPercent = readGstPercent(priceRecord["gstPercent"]);
        const highlights = readHighlights(body["highlights"]);
        const benefits = readBenefits(body["benefits"]);
        const ctaRecord = asRecord(body["ctas"]);
        const exploreLabel = readLocalized(asRecord(ctaRecord["explore"])["label"], "Explore button label", PLAN_LIMITS.CTA_LABEL_MAX);
        const purchaseLabel = readLocalized(asRecord(ctaRecord["purchase"])["label"], "Purchase button label", PLAN_LIMITS.CTA_LABEL_MAX);
        // Blank slug keeps the current one. A changed slug must be valid and not used by another plan.
        const providedSlug = readString(body["slug"]).toLowerCase();
        const slug = providedSlug || plan.slug;
        if (slug !== plan.slug) {
            if (slug.length > PLAN_LIMITS.SLUG_MAX || !PLAN_SLUG_PATTERN.test(slug)) {
                throw new ValidationError("Slug may only contain lowercase letters, numbers and hyphens.");
            }
            if (RESERVED_PLAN_SLUGS.includes(slug)) {
                throw new ValidationError("This slug is reserved. Please choose another one.");
            }
            if (await SafarSurakshaPlan.exists({ slug, _id: { $ne: plan._id } })) {
                res.status(409).json({
                    success: false,
                    message: "A plan with this slug already exists.",
                });
                return;
            }
        }
        const { cardImage, heroImage } = readUploadedFiles(req);
        const removeHero = body["removeHero"] === true;
        if ((cardImage || heroImage) && !isImageKitConfigured()) {
            throw new ImageKitConfigError();
        }
        // ---- 2. Upload the replacement images (only the ones that were sent) ----
        const uploadOne = async (file, label) => {
            const uploaded = await uploadImage({
                buffer: file.buffer,
                fileName: `${slug}-${label}-${file.originalname}`.replace(/[^a-zA-Z0-9._-]/g, "-"),
                mimeType: file.mimetype,
                folder: IMAGEKIT_FOLDER,
            });
            uploadedFileIds.push(uploaded.fileId);
            return uploaded;
        };
        const card = cardImage ? await uploadOne(cardImage, "card") : null;
        const hero = heroImage ? await uploadOne(heroImage, "hero") : null;
        // ---- 3. Apply the changes ----
        plan.set({
            slug,
            ...(cost !== undefined ? { purchaseCostPaise: cost } : {}),
            ...(days !== undefined ? { validityDays: days } : {}),
            status: status,
            featured,
            provider: { name: providerName },
            name,
            tagline,
            audience,
            summary,
            price: {
                amount,
                gstPercent,
                totalAmount: calculateTotalWithGst(amount, gstPercent),
                currency: "INR",
                period: plan.price.period, // Retain legacy metadata only.
                isPlaceholder: priceRecord["isPlaceholder"] === true,
            },
            highlights,
            benefits,
            ctas: {
                explore: { label: exploreLabel },
                purchase: { label: purchaseLabel },
            },
        });
        if (card) {
            if (plan.image.cardFileId)
                replacedFileIds.push(plan.image.cardFileId);
            plan.set("image.card", card.url);
            plan.set("image.cardFileId", card.fileId);
        }
        if (hero) {
            if (plan.image.heroFileId)
                replacedFileIds.push(plan.image.heroFileId);
            plan.set("image.hero", hero.url);
            plan.set("image.heroFileId", hero.fileId);
        }
        else if (removeHero) {
            if (plan.image.heroFileId)
                replacedFileIds.push(plan.image.heroFileId);
            plan.set("image.hero", "");
            plan.set("image.heroFileId", undefined);
        }
        await plan.save();
        // The old images are no longer used. A failure here should not undo the update.
        for (const fileId of replacedFileIds) {
            await deleteImage(fileId).catch((cleanupError) => {
                console.error("Could not delete replaced image from ImageKit:", cleanupError);
            });
        }
        res.status(200).json({
            success: true,
            message: "Plan updated successfully.",
            plan,
        });
    }
    catch (error) {
        // Don't leave orphan images in ImageKit if saving to the database failed
        for (const fileId of uploadedFileIds) {
            await deleteImage(fileId).catch((cleanupError) => {
                console.error("Could not clean up uploaded image:", cleanupError);
            });
        }
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (error instanceof ImageKitConfigError) {
            console.error(error.message);
            res.status(500).json({
                success: false,
                message: "Image storage is not configured on the server.",
            });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "A plan with this slug already exists.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid plan data.",
            });
            return;
        }
        console.error("Update Safar Suraksha plan error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PATCH /api/admin/safar-suraksha/plans/:id/status   (:id is the MongoDB _id)
// body: { status: "active" | "inactive" }
export const updateSafarSurakshaPlanStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid plan id.",
            });
            return;
        }
        const status = readString(asRecord(req.body)["status"]);
        if (!PLAN_STATUSES.includes(status)) {
            res.status(400).json({
                success: false,
                message: "Please choose a valid status.",
            });
            return;
        }
        const plan = await SafarSurakshaPlan.findById(id).select("+purchaseCostPaise");
        if (!plan) {
            res.status(404).json({
                success: false,
                message: "Plan not found.",
            });
            return;
        }
        plan.status = status;
        await plan.save();
        res.status(200).json({
            success: true,
            message: "Plan status updated.",
            plan,
        });
    }
    catch (error) {
        console.error("Update Safar Suraksha plan status error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// DELETE /api/admin/safar-suraksha/plans/:id   (:id is the MongoDB _id)
export const deleteSafarSurakshaPlan = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid plan id.",
            });
            return;
        }
        const deleted = await SafarSurakshaPlan.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "Plan not found.",
            });
            return;
        }
        // Remove the images from ImageKit too (only images uploaded from the admin panel have file ids).
        // A failure here should not undo the delete, so it is only logged.
        const fileIds = [deleted.image.cardFileId, deleted.image.heroFileId].filter((fileId) => Boolean(fileId));
        for (const fileId of fileIds) {
            await deleteImage(fileId).catch((cleanupError) => {
                console.error("Could not delete image from ImageKit:", cleanupError);
            });
        }
        res.status(200).json({
            success: true,
            message: "Plan deleted successfully.",
        });
    }
    catch (error) {
        console.error("Delete Safar Suraksha plan error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
//# sourceMappingURL=safarSurakshaPlanController.js.map