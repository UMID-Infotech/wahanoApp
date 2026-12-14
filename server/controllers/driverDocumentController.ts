// wahano-insurance/server/controllers/driverDocumentController.ts
//
// Documents uploaded by the admin for a driver registration (an InsuranceApplication).
// The files are stored in ImageKit; MongoDB only keeps the ImageKit url + file id.
//
// Admin (mounted under /api/admin, admin role only):
//   POST /api/admin/driver-registrations/:id/document   -> upload to ImageKit, or replace the old one
//   GET  /api/admin/driver-registrations/:id/document   -> the document's details + ImageKit url
//
// Driver (mounted under /api/driver, driver role only):
//   GET  /api/driver/documents                          -> the driver's own documents (with url)
import type { RequestHandler, Response } from "express";
import mongoose from "mongoose";

import DriverDocument, {
  DOCUMENT_ALLOWED_TYPES,
  DOCUMENT_MAX_SIZE_BYTES,
} from "../models/DriverDocument.js";
import InsuranceApplication from "../models/InsuranceApplication.js";
import {
  ImageKitConfigError,
  deleteImage,
  isImageKitConfigured,
  uploadImage,
} from "../services/imagekitService.js";

const IMAGEKIT_FOLDER = "/vahano/drivers/documents";

const toMetadata = (document: {
  application: mongoose.Types.ObjectId;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  updatedAt: Date;
}) => ({
  applicationId: document.application.toString(),
  fileName: document.fileName,
  mimeType: document.mimeType,
  size: document.size,
  url: document.url,
  uploadedAt: document.updatedAt,
});

const invalidId = (res: Response): void => {
  res
    .status(400)
    .json({ success: false, message: "Invalid driver registration id." });
};

// Only trust the real file signature, not just the type the browser claims
const matchesSignature = (mimeType: string, data: Buffer): boolean => {
  switch (mimeType) {
    case "application/pdf":
      return data.subarray(0, 5).toString("latin1") === "%PDF-";
    case "image/jpeg":
      return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
    case "image/png":
      return data
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/webp":
      return (
        data.subarray(0, 4).toString("latin1") === "RIFF" &&
        data.subarray(8, 12).toString("latin1") === "WEBP"
      );
    default:
      return false;
  }
};

// POST /api/admin/driver-registrations/:id/document   (multipart, field "document")
export const uploadDriverDocument: RequestHandler = async (req, res) => {
  let uploadedFileId = "";

  try {
    const applicationId = String(req.params["id"]);

    if (!mongoose.isValidObjectId(applicationId)) {
      invalidId(res);
      return;
    }

    const file = req.file;

    if (!file) {
      res.status(400).json({
        success: false,
        message: "Please choose a document to upload.",
      });
      return;
    }

    if (
      !(DOCUMENT_ALLOWED_TYPES as readonly string[]).includes(file.mimetype) ||
      file.size > DOCUMENT_MAX_SIZE_BYTES ||
      !matchesSignature(file.mimetype, file.buffer)
    ) {
      res.status(400).json({
        success: false,
        message:
          "Only valid PDF, JPG, PNG or WebP files up to 5 MB are allowed.",
      });
      return;
    }

    if (!isImageKitConfigured()) {
      throw new ImageKitConfigError();
    }

    const application = await InsuranceApplication.exists({
      _id: applicationId,
    });

    if (!application) {
      res
        .status(404)
        .json({ success: false, message: "Driver registration not found." });
      return;
    }

    // Keep only a plain file name (no path); multer gives the client's original name
    const originalName =
      (file.originalname.split(/[\\/]/).pop() ?? "document").slice(0, 255) ||
      "document";

    // ---- Upload the file to ImageKit ----
    const uploaded = await uploadImage({
      buffer: file.buffer,
      fileName: `${applicationId}-${originalName}`.replace(
        /[^a-zA-Z0-9._-]/g,
        "-",
      ),
      mimeType: file.mimetype,
      folder: IMAGEKIT_FOLDER,
    });

    uploadedFileId = uploaded.fileId;

    // ---- Save the url in MongoDB (one document per application: replace the old one) ----
    const existing = await DriverDocument.findOne({
      application: applicationId,
    });
    const previousFileId = existing?.fileId ?? "";

    const document =
      existing ?? new DriverDocument({ application: applicationId });

    document.fileName = originalName;
    document.mimeType = file.mimetype;
    document.size = file.size;
    document.url = uploaded.url;
    document.fileId = uploaded.fileId;
    document.uploadedBy = req.user?._id ?? null;

    await document.save();

    uploadedFileId = ""; // saved, nothing to clean up any more

    // Re-upload: remove the replaced file from ImageKit (the new one is already saved)
    if (previousFileId) {
      await deleteImage(previousFileId).catch((cleanupError: unknown) => {
        console.error(
          "Could not delete the old document from ImageKit:",
          cleanupError,
        );
      });
    }

    res.status(existing ? 200 : 201).json({
      success: true,
      message: existing ? "Document re-uploaded." : "Document uploaded.",
      document: toMetadata(document),
    });
  } catch (error) {
    // Don't leave an orphan file in ImageKit if saving to the database failed
    if (uploadedFileId) {
      await deleteImage(uploadedFileId).catch((cleanupError: unknown) => {
        console.error("Could not clean up uploaded document:", cleanupError);
      });
    }

    if (error instanceof ImageKitConfigError) {
      console.error(error.message);
      res.status(500).json({
        success: false,
        message: "File storage (ImageKit) is not configured on the server.",
      });
      return;
    }

    console.error("Upload driver document error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// GET /api/admin/driver-registrations/:id/document
export const getDriverDocument: RequestHandler = async (req, res) => {
  try {
    const applicationId = String(req.params["id"]);

    if (!mongoose.isValidObjectId(applicationId)) {
      invalidId(res);
      return;
    }

    const document = await DriverDocument.findOne({
      application: applicationId,
    });

    if (!document) {
      res
        .status(404)
        .json({ success: false, message: "No document uploaded yet." });
      return;
    }

    res.status(200).json({ success: true, document: toMetadata(document) });
  } catch (error) {
    console.error("Get driver document error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// GET /api/driver/documents
// The driver's applications: linked to the account, or (for older applications) made with the
// same email / mobile number. Same rule as GET /api/driver/insurance. Cancelled ones are skipped.
export const getMyDocuments: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user) {
      res
        .status(401)
        .json({ success: false, message: "Authentication required." });
      return;
    }

    const matchers: Array<Record<string, unknown>> = [
      { user: user._id },
      { "driver.email": user.email.toLowerCase() },
    ];

    if (user.phone) matchers.push({ "driver.phone": user.phone });

    const applications = await InsuranceApplication.find({
      $or: matchers,
      status: { $ne: "cancelled" },
    }).sort({ createdAt: -1 });

    const documents =
      applications.length > 0
        ? await DriverDocument.find({
            application: { $in: applications.map((item) => item._id) },
          })
        : [];

    const byApplication = new Map(
      documents.map((item) => [item.application.toString(), item]),
    );

    const rows = applications.flatMap((application) => {
      const document = byApplication.get(application._id.toString());

      if (!document) return [];

      return [
        {
          ...toMetadata(document),
          applicationNumber: application.applicationNumber,
          planName: application.plan.name,
        },
      ];
    });

    res.status(200).json({ success: true, documents: rows });
  } catch (error) {
    console.error("Get my documents error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
