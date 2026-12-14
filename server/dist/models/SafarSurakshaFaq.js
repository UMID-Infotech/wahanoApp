import { collections } from "../config/safarSurakshaCollections.js";
//
// One document per FAQ shown in the Safar Suraksha website's FAQ section
// (src/safar-suraksha/sections/SafarSurakshaFaqSection.tsx).
//
// The shape mirrors an item of the old static file src/safar-suraksha/data/home/faq.json:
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
export const SAFAR_SURAKSHA_FAQ_LANGUAGES = ["en", "hi", "hinglish"];
export const SAFAR_SURAKSHA_FAQ_LIMITS = Object.freeze({
    ID_MAX: 80,
    QUESTION_MIN: 5,
    QUESTION_MAX: 300,
    ANSWER_MIN: 10,
    ANSWER_MAX: 2000,
});
export const SAFAR_SURAKSHA_FAQ_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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
const safarSurakshaFaqSchema = new mongoose.Schema({
    // Same key as faq.json. Defining `id` here makes Mongoose use it as a normal field
    // instead of its default virtual `id` (the _id as a string).
    id: {
        type: String,
        required: [true, "FAQ id is required."],
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: SAFAR_SURAKSHA_FAQ_LIMITS.ID_MAX,
        match: [
            SAFAR_SURAKSHA_FAQ_ID_PATTERN,
            "FAQ id may only contain lowercase letters, numbers and hyphens.",
        ],
    },
    question: {
        type: createLocalizedSchema("Question", SAFAR_SURAKSHA_FAQ_LIMITS.QUESTION_MIN, SAFAR_SURAKSHA_FAQ_LIMITS.QUESTION_MAX),
        required: true,
    },
    answer: {
        type: createLocalizedSchema("Answer", SAFAR_SURAKSHA_FAQ_LIMITS.ANSWER_MIN, SAFAR_SURAKSHA_FAQ_LIMITS.ANSWER_MAX),
        required: true,
    },
    order: {
        type: Number,
        default: 0,
        index: true,
    },
}, {
    timestamps: true,
    collection: collections.faqs,
});
safarSurakshaFaqSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeFaq } = ret;
        return safeFaq;
    },
});
const SafarSurakshaFaq = mongoose.model("SafarSurakshaFaq", safarSurakshaFaqSchema);
export default SafarSurakshaFaq;
//# sourceMappingURL=SafarSurakshaFaq.js.map