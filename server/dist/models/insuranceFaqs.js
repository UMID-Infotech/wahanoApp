// wahano-insurance/server/models/insuranceFaqs.ts
//
// One document per FAQ shown in the insurance website's FAQ section
// (src/insurance/sections/InsuranceFaqSection.tsx).
//
// The shape mirrors an item of the old static file src/insurance/data/home/faq.json:
//
//   {
//     "id": "what-is-safar-suraksha",
//     "question": { "en": "...", "hi": "...", "hinglish": "..." },
//     "answer":   { "en": "...", "hi": "...", "hinglish": "..." }
//   }
//
// `order` controls the display order on the website. createdAt / updatedAt are added
// automatically by Mongoose.
//
// NOTE: the section heading, description and info card of faq.json are NOT stored per FAQ.
// They belong to the section, so they stay in the JSON file.
import mongoose from "mongoose";
export const INSURANCE_FAQ_LANGUAGES = ["en", "hi", "hinglish"];
export const INSURANCE_FAQ_LIMITS = Object.freeze({
    ID_MAX: 80,
    QUESTION_MIN: 5,
    QUESTION_MAX: 300,
    ANSWER_MIN: 10,
    ANSWER_MAX: 2000,
});
export const INSURANCE_FAQ_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Schema for one { en, hi, hinglish } text. Each language is required and length-checked.
const createLocalizedSchema = (label, min, max) => {
    const field = (language) => ({
        type: String,
        required: [true, `${label} (${language}) is required.`],
        trim: true,
        minlength: [
            min,
            `${label} (${language}) must be at least ${min} characters.`,
        ],
        maxlength: [
            max,
            `${label} (${language}) must be at most ${max} characters.`,
        ],
    });
    return new mongoose.Schema({
        en: field("English"),
        hi: field("Hindi"),
        hinglish: field("Hinglish"),
    }, { _id: false });
};
const insuranceFaqSchema = new mongoose.Schema({
    // Same key as faq.json. Defining `id` here makes Mongoose use it as a normal field
    // instead of its default virtual `id` (the _id as a string).
    id: {
        type: String,
        required: [true, "FAQ id is required."],
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: INSURANCE_FAQ_LIMITS.ID_MAX,
        match: [
            INSURANCE_FAQ_ID_PATTERN,
            "FAQ id may only contain lowercase letters, numbers and hyphens.",
        ],
    },
    question: {
        type: createLocalizedSchema("Question", INSURANCE_FAQ_LIMITS.QUESTION_MIN, INSURANCE_FAQ_LIMITS.QUESTION_MAX),
        required: true,
    },
    answer: {
        type: createLocalizedSchema("Answer", INSURANCE_FAQ_LIMITS.ANSWER_MIN, INSURANCE_FAQ_LIMITS.ANSWER_MAX),
        required: true,
    },
    order: {
        type: Number,
        default: 0,
        index: true,
    },
}, {
    timestamps: true,
});
insuranceFaqSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeFaq } = ret;
        return safeFaq;
    },
});
const InsuranceFaq = mongoose.model("InsuranceFaq", insuranceFaqSchema);
export default InsuranceFaq;
//# sourceMappingURL=insuranceFaqs.js.map