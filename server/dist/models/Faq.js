// wahano-insurance/server/models/Faq.ts
//
// One document per FAQ item. The fields mirror the objects inside the
// "items" array of src/data/faqs.json:
//
//   { "id": "local-cab", "question": "...", "answer": "..." }
//
// `order` controls the display order on the public site, and the timestamps
// (createdAt / updatedAt) are added automatically by Mongoose.
//
// NOTE: the section-level keys of faqs.json ("label" and "heading") are NOT
// stored per FAQ — they belong to the section, so they stay in the JSON file.
import mongoose from "mongoose";
export const FAQ_LIMITS = Object.freeze({
    ID_MAX: 80,
    QUESTION_MIN: 5,
    QUESTION_MAX: 300,
    ANSWER_MIN: 10,
    ANSWER_MAX: 2000,
});
export const FAQ_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const faqSchema = new mongoose.Schema({
    // Same key as faqs.json. Defining `id` here makes Mongoose use it as a
    // normal field instead of its default virtual `id` (the _id as a string).
    id: {
        type: String,
        required: [true, "FAQ id is required."],
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: FAQ_LIMITS.ID_MAX,
        match: [
            FAQ_ID_PATTERN,
            "FAQ id may only contain lowercase letters, numbers and hyphens.",
        ],
    },
    question: {
        type: String,
        required: [true, "Question is required."],
        trim: true,
        minlength: FAQ_LIMITS.QUESTION_MIN,
        maxlength: FAQ_LIMITS.QUESTION_MAX,
    },
    answer: {
        type: String,
        required: [true, "Answer is required."],
        trim: true,
        minlength: FAQ_LIMITS.ANSWER_MIN,
        maxlength: FAQ_LIMITS.ANSWER_MAX,
    },
    order: {
        type: Number,
        default: 0,
        index: true,
    },
}, {
    timestamps: true,
});
faqSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeFaq } = ret;
        return safeFaq;
    },
});
const Faq = mongoose.model("Faq", faqSchema);
export default Faq;
//# sourceMappingURL=Faq.js.map