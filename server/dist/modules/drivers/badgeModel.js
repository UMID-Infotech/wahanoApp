import { Schema, model } from "mongoose";
import { driver, ref, choice, date } from "../operations/fields.js";
// No badge row means the driver has never requested or received a badge.
export const DriverBadge = model("DriverBadge", new Schema({
    driver: { ...driver, unique: true },
    state: choice("pending", "verified", "rejected", "removed"),
    revision: { type: Number, required: true },
    history: [
        {
            state: choice("pending", "verified", "rejected", "removed"),
            at: date,
            by: ref("User"),
            service: ref("Service", false),
            serviceName: String,
        },
    ],
}, { timestamps: true }));
//# sourceMappingURL=badgeModel.js.map