import { Schema } from "mongoose";
export const ref = (name, required = true) => ({
    type: Schema.Types.ObjectId,
    ref: name,
    required,
});
export const choice = (...values) => ({
    type: String,
    required: true,
    enum: values,
});
export const count = (min = 0) => ({
    type: Number,
    required: true,
    min,
    validate: Number.isSafeInteger,
});
export const label = { type: String, trim: true, required: true };
export const date = { type: Date, required: true };
export const driver = ref("User");
export const service = ref("Service");
//# sourceMappingURL=fields.js.map