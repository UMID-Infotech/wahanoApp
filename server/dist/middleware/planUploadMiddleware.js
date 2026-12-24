import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import ImageKit from "@imagekit/nodejs";
import { env } from "../config/env.js";
import { mediaKeys } from "../modules/safar-suraksha/planContent.js";
const fields = ["cardImage", "heroImage", ...mediaKeys];
const tickets = mongoose.model("PlanMediaTicket", new mongoose.Schema({
    nonce: { type: String, unique: true },
    owner: String,
    slot: String,
    expires: { type: Date, expires: 0 },
}));
const root = "/vahano/safar-suraksha/plans/";
export const uploadPlanImages = async (req, res, next) => {
    if (!req.is("application/json")) {
        res
            .status(415)
            .json({ message: "Use direct ImageKit uploads. Only JSON is accepted." });
        return;
    }
    const owner = String(req.user?._id ?? "");
    if (!owner) {
        res.status(403).json({ message: "Sign in as an administrator." });
        return;
    }
    const slot = req.body?.uploadSlot;
    const refs = req.body?.assets ?? {};
    if (slot === undefined && Object.keys(refs).length === 0) {
        next();
        return;
    }
    if (env.demo) {
        res.status(503).json({ message: "ImageKit uploads are disabled in demo mode." });
        return;
    }
    if (!env.IMAGEKIT_PRIVATE_KEY || !env.IMAGEKIT_PUBLIC_KEY) {
        res
            .status(503)
            .json({ message: "Configure both ImageKit keys before uploading." });
        return;
    }
    const kit = new ImageKit({ privateKey: env.IMAGEKIT_PRIVATE_KEY });
    try {
        if (slot !== undefined) {
            if (!fields.includes(slot)) {
                res.status(400).json({ message: "Unknown image field." });
                return;
            }
            const nonce = randomUUID();
            await tickets.create({
                nonce,
                owner,
                slot,
                expires: new Date(Date.now() + 900000),
            });
            res
                .set("Cache-Control", "no-store")
                .json({
                ...kit.helper.getAuthenticationParameters(nonce, Math.floor(Date.now() / 1000) + 300),
                folder: root + nonce,
                publicKey: env.IMAGEKIT_PUBLIC_KEY,
            });
            return;
        }
        const verified = {};
        for (const key of Object.keys(refs)) {
            const { fileId, token } = refs[key] ?? {};
            if (!fields.includes(key) ||
                typeof fileId !== "string" ||
                !/^[a-zA-Z0-9_-]{1,100}$/.test(fileId) ||
                typeof token !== "string" ||
                !(await tickets.findOneAndDelete({
                    owner,
                    slot: key,
                    nonce: token,
                    expires: { $gt: new Date() },
                }))) {
                res
                    .status(400)
                    .json({
                    message: "Invalid or expired image reference. Retry the upload.",
                });
                return;
            }
            const file = await kit.files.get(fileId);
            if (file.fileId !== fileId ||
                !file.filePath?.startsWith(root + token + "/") ||
                file.fileType !== "image" ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.mime ?? "") ||
                !file.size ||
                file.size > 5242880 ||
                !file.url?.startsWith("https://")) {
                res
                    .status(400)
                    .json({ message: "Use a JPG, PNG or WebP image up to 5 MB." });
                return;
            }
            verified[key] = { url: file.url, fileId };
        }
        Object.assign(req, { verifiedPlanImages: verified });
    }
    catch {
        res
            .status(502)
            .json({ message: "Could not verify the ImageKit upload. Try again." });
        return;
    }
    next();
};
//# sourceMappingURL=planUploadMiddleware.js.map