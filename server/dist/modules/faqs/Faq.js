import mongoose from "mongoose";
export const FAQ_LANGUAGES = ["en", "hi", "hinglish"];
export const FAQ_LIMITS = Object.freeze({
    ID_MAX: 80,
    QUESTION_MIN: 5,
    QUESTION_MAX: 300,
    ANSWER_MIN: 10,
    ANSWER_MAX: 2000,
});
export const FAQ_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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
const faqSchema = new mongoose.Schema({
    // Same key as faq.json. Defining `id` here makes Mongoose use it as a normal field
    // instead of its default virtual `id` (the _id as a string).
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        default: null,
    },
    isActive: { type: Boolean, default: true },
    id: {
        type: String,
        required: [true, "FAQ id is required."],
        trim: true,
        lowercase: true,
        maxlength: FAQ_LIMITS.ID_MAX,
        match: [
            FAQ_ID_PATTERN,
            "FAQ id may only contain lowercase letters, numbers and hyphens.",
        ],
    },
    question: {
        type: createLocalizedSchema("Question", FAQ_LIMITS.QUESTION_MIN, FAQ_LIMITS.QUESTION_MAX),
        required: true,
    },
    answer: {
        type: createLocalizedSchema("Answer", FAQ_LIMITS.ANSWER_MIN, FAQ_LIMITS.ANSWER_MAX),
        required: true,
    },
    order: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger,
        index: true,
    },
}, {
    timestamps: true,
    collection: "faqs",
});
faqSchema.index({ serviceId: 1, id: 1 }, { unique: true });
faqSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeFaq } = ret;
        return safeFaq;
    },
});
const Faq = mongoose.model("Faq", faqSchema);
export default Faq;
//# sourceMappingURL=Faq.js.map