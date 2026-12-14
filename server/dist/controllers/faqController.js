import mongoose from "mongoose";
import Faq, { FAQ_ID_PATTERN, FAQ_LIMITS } from "../models/Faq.js";
const slugify = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
// Builds a slug that is not used yet: "how-to-book", "how-to-book-2", ...
const generateUniqueId = async (question) => {
    const base = slugify(question) || "faq";
    let candidate = base;
    let counter = 2;
    while (await Faq.exists({ id: candidate })) {
        candidate = `${base}-${counter}`;
        counter += 1;
    }
    return candidate;
};
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
// GET /api/faqs  (public — used by the website FAQ section)
// GET /api/admin/faqs  (admin — used by the admin table)
export const getFaqs = async (_req, res) => {
    try {
        const faqs = await Faq.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json({
            success: true,
            faqs,
        });
    }
    catch (error) {
        console.error("Get FAQs error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// POST /api/admin/faqs
export const createFaq = async (req, res) => {
    try {
        const body = (req.body ?? {});
        const question = typeof body["question"] === "string" ? body["question"].trim() : "";
        const answer = typeof body["answer"] === "string" ? body["answer"].trim() : "";
        const providedId = typeof body["id"] === "string" ? body["id"].trim().toLowerCase() : "";
        if (question.length < FAQ_LIMITS.QUESTION_MIN ||
            question.length > FAQ_LIMITS.QUESTION_MAX) {
            res.status(400).json({
                success: false,
                message: `Question must be between ${FAQ_LIMITS.QUESTION_MIN} and ${FAQ_LIMITS.QUESTION_MAX} characters.`,
            });
            return;
        }
        if (answer.length < FAQ_LIMITS.ANSWER_MIN ||
            answer.length > FAQ_LIMITS.ANSWER_MAX) {
            res.status(400).json({
                success: false,
                message: `Answer must be between ${FAQ_LIMITS.ANSWER_MIN} and ${FAQ_LIMITS.ANSWER_MAX} characters.`,
            });
            return;
        }
        if (providedId &&
            (providedId.length > FAQ_LIMITS.ID_MAX ||
                !FAQ_ID_PATTERN.test(providedId))) {
            res.status(400).json({
                success: false,
                message: "FAQ id may only contain lowercase letters, numbers and hyphens.",
            });
            return;
        }
        if (providedId && (await Faq.exists({ id: providedId }))) {
            res.status(409).json({
                success: false,
                message: "A FAQ with this id already exists.",
            });
            return;
        }
        const id = providedId || (await generateUniqueId(question));
        // Put the new FAQ at the end of the list
        const last = await Faq.findOne().sort({ order: -1 }).select("order");
        const order = (last?.order ?? -1) + 1;
        const faq = await Faq.create({ id, question, answer, order });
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
                message: "A FAQ with this id already exists.",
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
// GET /api/admin/faqs/:id   (admin — one FAQ, used to pre-fill the edit form; :id is the MongoDB _id)
export const getFaqById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid FAQ id.",
            });
            return;
        }
        const faq = await Faq.findById(id);
        if (!faq) {
            res.status(404).json({
                success: false,
                message: "FAQ not found.",
            });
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
// body: { question, answer, id? }   — a blank / missing `id` keeps the current one
export const updateFaq = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid FAQ id.",
            });
            return;
        }
        const faq = await Faq.findById(id);
        if (!faq) {
            res.status(404).json({
                success: false,
                message: "FAQ not found.",
            });
            return;
        }
        const body = (req.body ?? {});
        const question = typeof body["question"] === "string" ? body["question"].trim() : "";
        const answer = typeof body["answer"] === "string" ? body["answer"].trim() : "";
        const providedId = typeof body["id"] === "string" ? body["id"].trim().toLowerCase() : "";
        if (question.length < FAQ_LIMITS.QUESTION_MIN ||
            question.length > FAQ_LIMITS.QUESTION_MAX) {
            res.status(400).json({
                success: false,
                message: `Question must be between ${FAQ_LIMITS.QUESTION_MIN} and ${FAQ_LIMITS.QUESTION_MAX} characters.`,
            });
            return;
        }
        if (answer.length < FAQ_LIMITS.ANSWER_MIN ||
            answer.length > FAQ_LIMITS.ANSWER_MAX) {
            res.status(400).json({
                success: false,
                message: `Answer must be between ${FAQ_LIMITS.ANSWER_MIN} and ${FAQ_LIMITS.ANSWER_MAX} characters.`,
            });
            return;
        }
        const newId = providedId || faq.id;
        // A changed id must be valid and not used by another FAQ
        if (newId !== faq.id) {
            if (newId.length > FAQ_LIMITS.ID_MAX || !FAQ_ID_PATTERN.test(newId)) {
                res.status(400).json({
                    success: false,
                    message: "FAQ id may only contain lowercase letters, numbers and hyphens.",
                });
                return;
            }
            if (await Faq.exists({ id: newId, _id: { $ne: faq._id } })) {
                res.status(409).json({
                    success: false,
                    message: "A FAQ with this id already exists.",
                });
                return;
            }
        }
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
                message: "A FAQ with this id already exists.",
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
            res.status(400).json({
                success: false,
                message: "Invalid FAQ id.",
            });
            return;
        }
        const deleted = await Faq.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "FAQ not found.",
            });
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