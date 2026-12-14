// wahano-insurance/server/middleware/uploadMiddleware.ts
//
// Reads a single image from a multipart/form-data request (field name: "thumbnail")
// into memory, so it can be forwarded to ImageKit. Nothing is written to disk.
import type { RequestHandler } from "express";
import multer from "multer";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const INVALID_TYPE = "INVALID_IMAGE_TYPE";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error(INVALID_TYPE));
  },
});

export const uploadThumbnail: RequestHandler = (req, res, next) => {
  upload.single("thumbnail")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      res.status(400).json({
        success: false,
        message: "Image must be 5 MB or smaller.",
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

    console.error("Upload error:", error);

    res.status(400).json({
      success: false,
      message: "Could not read the uploaded image.",
    });
  });
};
