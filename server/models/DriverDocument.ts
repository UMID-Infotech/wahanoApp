// wahano-insurance/server/models/DriverDocument.ts
//
// The document an admin uploads for one driver registration (one "Get insured" application).
// Stored in the "driverdocuments" collection.
//
//   application -> the InsuranceApplication row in /admin/drivers (one document per application;
//                  uploading again replaces it)
//   url         -> where the file lives in ImageKit (the file itself is NOT stored in MongoDB)
//   fileId      -> the ImageKit file id, used to delete the old file when it is re-uploaded

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export const DOCUMENT_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const DOCUMENT_ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export interface IDriverDocument {
  application: Types.ObjectId;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  fileId: string;
  uploadedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export type DriverDocumentModel = Model<IDriverDocument>;

export type DriverDocumentDocument = HydratedDocument<IDriverDocument>;

const driverDocumentSchema = new mongoose.Schema<
  IDriverDocument,
  DriverDocumentModel
>(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InsuranceApplication",
      required: true,
      unique: true,
    },

    fileName: { type: String, required: true, trim: true, maxlength: 255 },

    mimeType: {
      type: String,
      required: true,
      enum: {
        values: DOCUMENT_ALLOWED_TYPES,
        message: "Unsupported file type.",
      },
    },

    size: {
      type: Number,
      required: true,
      min: 1,
      max: DOCUMENT_MAX_SIZE_BYTES,
    },

    url: { type: String, required: true, trim: true },

    fileId: { type: String, required: true, trim: true },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "driverdocuments",
  },
);

const DriverDocument = mongoose.model<IDriverDocument, DriverDocumentModel>(
  "DriverDocument",
  driverDocumentSchema,
);

export default DriverDocument;
