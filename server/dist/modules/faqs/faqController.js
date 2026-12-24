import Service, { visible } from "../services/Service.js";
import mongoose from "mongoose";
import Faq, { FAQ_ID_PATTERN, FAQ_LIMITS, FAQ_LANGUAGES, } from "./Faq.js";
const LANGUAGE_LABELS = {
    en: "English",
    hi: "Hindi",
    hinglish: "Hinglish",
};
const slugify = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
// Builds a slug that is not used yet: "how-to-claim", "how-to-claim-2", ...
const generateUniqueId = async (question, serviceId) => {
    const base = slugify(question) || "faq";
    let candidate = base;
    let counter = 2;
    while (await Faq.exists({ serviceId, id: candidate })) {
        candidate = `${base}-${counter}`;
        counter += 1;
    }
    return candidate;
};
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
// Reads { en, hi, hinglish } from the request body and validates the length of each one.
const readLocalizedText = (raw, label, min, max) => {
    const source = (typeof raw === "object" && raw !== null ? raw : {});
    const result = {};
    for (const language of FAQ_LANGUAGES) {
        const text = typeof source[language] === "string" ? source[language].trim() : "";
        if (text.length < min || text.length > max) {
            return {
                error: `${label} (${LANGUAGE_LABELS[language]}) must be between ${min} and ${max} characters.`,
            };
        }
        result[language] = text;
    }
    return { value: result };
};
const readFaqBody = (body) => {
    const question = readLocalizedText(body["question"], "Question", FAQ_LIMITS.QUESTION_MIN, FAQ_LIMITS.QUESTION_MAX);
    if (question.error !== undefined)
        return { error: question.error };
    const answer = readLocalizedText(body["answer"], "Answer", FAQ_LIMITS.ANSWER_MIN, FAQ_LIMITS.ANSWER_MAX);
    if (answer.error !== undefined)
        return { error: answer.error };
    const providedId = typeof body["id"] === "string" ? body["id"].trim().toLowerCase() : "";
    if (providedId &&
        (providedId.length > FAQ_LIMITS.ID_MAX || !FAQ_ID_PATTERN.test(providedId))) {
        return {
            error: "FAQ id may only contain lowercase letters, numbers and hyphens.",
        };
    }
    return {
        value: { question: question.value, answer: answer.value, providedId },
    };
};
const scoped = (base) => base.endsWith("/safar-suraksha/faqs");
export const listFaqs = (admin = false) => async (req, res) => {
    const legacy = scoped(req.baseUrl);
    const code = legacy ? "SAFAR_SURAKSHA" : req.query["service"];
    // Mobile discovery is opt-in. An explicit service code always takes precedence.
    const slug = req.query["serviceSlug"];
    if (!admin &&
        code === undefined &&
        req.query["channel"] === "mobile" &&
        (slug !== undefined || req.query["scope"] === "all")) {
        if (slug !== undefined && (typeof slug !== "string" || !slug.trim())) {
            res
                .status(400)
                .json({ success: false, message: "Invalid service slug." });
            return;
        }
        const services = await Service.find({
            ...visible(true),
            ...(slug === undefined ? {} : { slug }),
        })
            .select("_id name code")
            .sort({ displayOrder: 1, name: 1, _id: 1 });
        const ids = services.map((service) => service._id);
        const rows = await Faq.find({
            isActive: true,
            serviceId: { $in: slug === undefined ? [null, ...ids] : ids },
        }).sort({ order: 1, createdAt: 1, _id: 1 });
        const groups = new Map();
        for (const row of rows) {
            const key = row.serviceId?.toString() ?? "";
            const group = groups.get(key);
            if (group)
                group.push(row);
            else
                groups.set(key, [row]);
        }
        const sections = services.map((s) => ({
            key: String(s._id),
            serviceName: s.name,
            serviceCode: s.code,
        }));
        if (slug === undefined)
            sections.unshift({ key: "", serviceName: "General", serviceCode: "" });
        res.json({
            success: true,
            faqs: sections.flatMap(({ key, serviceName, serviceCode }) => (groups.get(key) ?? []).map(({ id, question, answer }) => ({
                id,
                question,
                answer,
                serviceName,
                serviceCode,
            }))),
        });
        return;
    }
    let serviceId = null;
    if (code !== undefined) {
        if (typeof code !== "string" || !code) {
            res
                .status(400)
                .json({ success: false, message: "Invalid service code." });
            return;
        }
        const service = await Service.findOne(admin
            ? { code }
            : { code, ...visible(req.query["channel"] === "mobile") });
        if (!service) {
            res.json({ success: true, faqs: [] });
            return;
        }
        serviceId = service._id;
    }
    const faqs = await Faq.find(admin ? (code ? { serviceId } : {}) : { serviceId, isActive: true }).sort({ order: 1, createdAt: 1, _id: 1 });
    // Keep the general website's plain-text response for older clients.
    const plain = !admin && !code && req.query["localized"] !== "true";
    res.json({
        success: true,
        faqs: plain
            ? faqs.map((f) => ({
                ...f.toJSON(),
                question: f.question.en,
                answer: f.answer.en,
            }))
            : faqs,
    });
};
export const getFaqs = listFaqs();
async function scope(body, legacy, current) {
    let serviceId = body["serviceId"] === undefined
        ? (current?.serviceId ?? null)
        : body["serviceId"];
    if (legacy)
        serviceId = (await Service.findOne({ code: "SAFAR_SURAKSHA" }))?._id;
    if (serviceId !== null &&
        (!mongoose.isObjectIdOrHexString(serviceId) ||
            !(await Service.exists({ _id: serviceId }))))
        return null;
    const isActive = body["isActive"] === undefined
        ? (current?.isActive ?? true)
        : body["isActive"];
    const order = body["order"] === undefined ? current?.order : body["order"];
    if (typeof isActive !== "boolean" ||
        (order !== undefined &&
            (typeof order !== "number" || !Number.isSafeInteger(order) || order < 0)))
        return null;
    return {
        serviceId: serviceId === null
            ? null
            : new mongoose.Types.ObjectId(String(serviceId)),
        isActive,
        order,
    };
}
async function byId(id, legacy) {
    if (!legacy)
        return { _id: id };
    const service = await Service.findOne({ code: "SAFAR_SURAKSHA" });
    return { _id: id, serviceId: service?._id ?? { $in: [] } };
}
// POST /api/admin/faqs
export const createFaq = async (req, res) => {
    try {
        const parsed = readFaqBody((req.body ?? {}));
        if (parsed.error !== undefined) {
            res.status(400).json({ success: false, message: parsed.error });
            return;
        }
        const { question, answer, providedId } = parsed.value;
        const fields = await scope(req.body, scoped(req.baseUrl));
        if (!fields) {
            res.status(400).json({
                success: false,
                message: "Invalid service, visibility or order.",
            });
            return;
        }
        const { serviceId, isActive } = fields;
        if (providedId && (await Faq.exists({ serviceId, id: providedId }))) {
            res.status(409).json({
                success: false,
                message: "This FAQ ID already exists for the selected service.",
            });
            return;
        }
        const id = providedId || (await generateUniqueId(question.en, serviceId));
        // Put the new FAQ at the end of the list
        const last = await Faq.findOne({ serviceId })
            .sort({ order: -1 })
            .select("order");
        const order = fields.order ?? (last?.order ?? -1) + 1;
        const faq = await Faq.create({
            serviceId,
            isActive,
            id,
            question,
            answer,
            order,
        });
        res.status(201).json({
            success: true,
            message: "FAQ created successfully.",
            faq,
        });
    }
    catch (error) {
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "This FAQ ID already exists for the selected service.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid FAQ data.",
            });
            return;
        }
        console.error("Create FAQ error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// GET /api/admin/faqs/:id   (:id is the MongoDB _id — pre-fills the edit form)
export const getFaqById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({ success: false, message: "Invalid FAQ id." });
            return;
        }
        const faq = await Faq.findOne(await byId(id, scoped(req.baseUrl)));
        if (!faq) {
            res.status(404).json({ success: false, message: "FAQ not found." });
            return;
        }
        res.status(200).json({
            success: true,
            faq,
        });
    }
    catch (error) {
        console.error("Get FAQ error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PUT /api/admin/faqs/:id   (:id is the MongoDB _id)
// body: { question: {en,hi,hinglish}, answer: {en,hi,hinglish}, id? } — a blank `id` keeps the current one
export const updateFaq = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({ success: false, message: "Invalid FAQ id." });
            return;
        }
        const faq = await Faq.findOne(await byId(id, scoped(req.baseUrl)));
        if (!faq) {
            res.status(404).json({ success: false, message: "FAQ not found." });
            return;
        }
        const parsed = readFaqBody((req.body ?? {}));
        if (parsed.error !== undefined) {
            res.status(400).json({ success: false, message: parsed.error });
            return;
        }
        const { question, answer, providedId } = parsed.value;
        const newId = providedId || faq.id;
        const fields = await scope(req.body, scoped(req.baseUrl), faq);
        if (!fields) {
            res.status(400).json({
                success: false,
                message: "Invalid service, visibility or order.",
            });
            return;
        }
        Object.assign(faq, fields);
        faq.id = newId;
        faq.question = question;
        faq.answer = answer;
        await faq.save();
        res.status(200).json({
            success: true,
            message: "FAQ updated successfully.",
            faq,
        });
    }
    catch (error) {
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "This FAQ ID already exists for the selected service.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid FAQ data.",
            });
            return;
        }
        console.error("Update FAQ error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// DELETE /api/admin/faqs/:id   (:id is the MongoDB _id)
export const deleteFaq = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({ success: false, message: "Invalid FAQ id." });
            return;
        }
        const deleted = await Faq.findOneAndDelete(await byId(id, scoped(req.baseUrl)));
        if (!deleted) {
            res.status(404).json({ success: false, message: "FAQ not found." });
            return;
        }
        res.status(200).json({
            success: true,
            message: "FAQ deleted successfully.",
        });
    }
    catch (error) {
        console.error("Delete FAQ error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
//# sourceMappingURL=faqController.js.map