import mongoose from "mongoose";
const schema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        immutable: true,
        match: /^[A-Z][A-Z0-9_]{1,59}$/,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        match: /^[a-z0-9]+(-[a-z0-9]+)*$/,
        maxlength: 100,
    },
    name: { type: String, trim: true, required: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 1000 },
    icon: { type: String, default: "", maxlength: 500 },
    image: { type: String, default: "", maxlength: 500 },
    displayOrder: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger,
    },
    isActive: { type: Boolean, default: false },
}, { timestamps: true, collection: "services" });
const Service = mongoose.model("Service", schema);
export default Service;
export const defaults = [
    {
        code: "SAFAR_SURAKSHA",
        name: "Wahano Safar Suraksha",
        slug: "wahano-safar-suraksha",
        isActive: true,
        displayOrder: 1,
    },
    {
        code: "REVIEW_RATING",
        name: "Wahano Review & Rating",
        slug: "wahano-review-rating",
        isActive: false,
        displayOrder: 2,
    },
];
export async function ensureServices() {
    await Service.init();
    for (const item of defaults)
        await Service.updateOne({ code: item.code }, {
            $setOnInsert: { ...item, createdAt: new Date(), updatedAt: new Date() },
        }, { upsert: true, timestamps: false });
}
//# sourceMappingURL=Service.js.map