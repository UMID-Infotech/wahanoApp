import multer from "multer";
import { MAX_IMAGE_SIZE_BYTES } from "./uploadMiddleware.js";
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const INVALID_TYPE = "INVALID_IMAGE_TYPE";
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 2 },
    fileFilter: (_req, file, callback) => {
        if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
            callback(null, true);
            return;
        }
        callback(new Error(INVALID_TYPE));
    },
});
export const uploadPlanImages = (req, res, next) => {
    upload.fields([
        { name: "cardImage", maxCount: 1 },
        { name: "heroImage", maxCount: 1 },
    ])(req, res, (error) => {
        if (!error) {
            next();
            return;
        }
        if (error instanceof multer.MulterError &&
            error.code === "LIMIT_FILE_SIZE") {
            res.status(400).json({
                success: false,
                message: "Each image must be 5 MB or smaller.",
            });
            return;
        }
        if (error instanceof Error && error.message === INVALID_TYPE) {
            res.status(400).json({
                success: false,
                message: "Only JPG, PNG or WebP images are allowed.",
            });
            return;
        }
        console.error("Plan upload error:", error);
        res.status(400).json({
            success: false,
            message: "Could not read the uploaded images.",
        });
    });
};
//# sourceMappingURL=planUploadMiddleware.js.map