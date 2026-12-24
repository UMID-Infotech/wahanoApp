import { crc32, inflateSync } from "node:zlib";
import ImageKit, { toFile } from "@imagekit/nodejs";
import multer from "multer";
import { Router } from "express";
import { validIcon } from "./iconUrl.js";
export { validIcon } from "./iconUrl.js";
const limit = 24;
const receive = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 500 * 1024, files: 1, fields: 0 },
}).single("icon");
// Only the PNG rendered by the picker is accepted. Never host raw SVG markup.
export function iconPng(bytes) {
    if (bytes.length < 45 ||
        !bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
        return false;
    if (bytes.toString("latin1", 12, 16) !== "IHDR" ||
        bytes.readUInt32BE(8) !== 13 ||
        bytes.readUInt32BE(16) !== 512 ||
        bytes.readUInt32BE(20) !== 512)
        return false;
    if (bytes[24] !== 8 ||
        ![2, 6].includes(bytes[25]) ||
        bytes.readUIntBE(26, 3) !== 0)
        return false;
    const chunks = [];
    for (let pos = 8; pos + 12 <= bytes.length;) {
        const size = bytes.readUInt32BE(pos);
        const end = pos + 8 + size;
        if (end + 4 > bytes.length ||
            crc32(bytes.subarray(pos + 4, end)) !== bytes.readUInt32BE(end))
            return false;
        const kind = bytes.toString("latin1", pos + 4, pos + 8);
        if (kind === "IDAT")
            chunks.push(bytes.subarray(pos + 8, end));
        if (kind === "IEND") {
            if (size || end + 4 !== bytes.length || !chunks.length)
                return false;
            const expected = 512 * (1 + 512 * (bytes[25] === 6 ? 4 : 3));
            try {
                return (inflateSync(Buffer.concat(chunks), { maxOutputLength: expected })
                    .length === expected);
            }
            catch {
                return false;
            }
        }
        pos = end + 4;
    }
    return false;
}
export function serviceIcons(key, scope = "services") {
    const folder = scope === "plans"
        ? "/wahano/icons/services/plans"
        : "/wahano/icons/services";
    const router = Router();
    const client = key.trim()
        ? new ImageKit({ privateKey: key.trim(), timeout: 20000, maxRetries: 0 })
        : null;
    router.use((_req, res, next) => {
        res.set("Cache-Control", "no-store");
        if (!client) {
            res.status(503).json({
                message: "ImageKit is unavailable. Paste an HTTPS icon URL instead.",
            });
            return;
        }
        next();
    });
    router.get("/", async (req, res) => {
        const page = Number(req.query.page ?? 0);
        if (!Number.isSafeInteger(page) || page < 0 || page > 10000) {
            res.status(400).json({ message: "Invalid page." });
            return;
        }
        try {
            const files = await client.assets.list({
                path: folder + "/",
                type: "file",
                fileType: "image",
                sort: "DESC_CREATED",
                skip: page * limit,
                limit: limit + 1,
            });
            const icons = files
                .slice(0, limit)
                .flatMap((f) => f.filePath?.slice(0, f.filePath.lastIndexOf("/")) === folder &&
                f.url &&
                validIcon(f.url)
                ? [{ url: f.url, name: f.name || "Icon" }]
                : []);
            res.json({ icons, more: files.length > limit });
        }
        catch {
            res
                .status(502)
                .json({ message: "Unable to load the ImageKit icon library." });
        }
    });
    router.post("/", (req, res) => {
        receive(req, res, async (error) => {
            const file = req.file;
            if (error ||
                !file ||
                file.mimetype !== "image/png" ||
                !iconPng(file.buffer)) {
                res.status(400).json({
                    message: "Select a valid icon. The processed PNG must be at most 500 KB.",
                });
                return;
            }
            try {
                const uploaded = await client.files.upload({
                    file: await toFile(file.buffer, "service.png", { type: "image/png" }),
                    fileName: "service.png",
                    folder,
                    useUniqueFileName: true,
                    overwriteFile: false,
                });
                if (!uploaded.url ||
                    !validIcon(uploaded.url) ||
                    uploaded.fileType !== "image")
                    throw Error();
                res.json({ url: uploaded.url });
            }
            catch {
                res.status(502).json({
                    message: "ImageKit upload failed. Retry or paste an HTTPS URL.",
                });
            }
        });
    });
    return router;
}
//# sourceMappingURL=serviceIcons.js.map