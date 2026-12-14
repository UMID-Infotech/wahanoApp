// wahano-insurance/server/middleware/documentUploadMiddleware.ts
//
// Reads a single document (field name: "document") from a multipart/form-data request into
// memory. Allowed: PDF, JPG, PNG, WebP up to 5 MB. Nothing is written to disk.
import type { RequestHandler } from "express";
import multer from "multer";

import {
  DOCUMENT_ALLOWED_TYPES,
  DOCUMENT_MAX_SIZE_BYTES,
} from "../models/DriverDocument.js";

const ALLOWED_TYPES = new Set<string>(DOCUMENT_ALLOWED_TYPES);

const INVALID_TYPE = "INVALID_DOCUMENT_TYPE";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: DOCUMENT_MAX_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_TYPES.has(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new Error(INVALID_TYPE));
  },
});

export const uploadDocument: RequestHandler = (req, res, next) => {
  upload.single("document")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      res
        .status(400)
        .json({ success: false, message: "Document must be 5 MB or smaller." });
      return;
    }

    if (error instanceof Error && error.message === INVALID_TYPE) {
      res.status(400).json({
        success: false,
        message: "Only PDF, JPG, PNG or WebP files are allowed.",
      });
      return;
    }

    console.error("Document upload error:", error);

    res.status(400).json({
      success: false,
      message: "Could not read the uploaded document.",
    });
  });
};
