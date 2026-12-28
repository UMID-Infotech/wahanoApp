//
// Thin wrapper around the official ImageKit Node SDK (@imagekit/nodejs).
// Uploads happen on the server so the private key never reaches the browser.
import ImageKit, { toFile } from "@imagekit/nodejs";

import { env } from "../../config/env.js";

export class ImageKitConfigError extends Error {
  constructor() {
    super("ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY in .env.");
    this.name = "ImageKitConfigError";
  }
}

export interface UploadedImage {
  url: string;
  fileId: string;
}

export interface UploadImageInput {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  folder: string;
}

let client: ImageKit | null = null;

export const isImageKitConfigured = (): boolean =>
  env.IMAGEKIT_PRIVATE_KEY !== "";

const getClient = (): ImageKit => {
  if (!isImageKitConfigured()) {
    throw new ImageKitConfigError();
  }

  client ??= new ImageKit({ privateKey: env.IMAGEKIT_PRIVATE_KEY });

  return client;
};

export const uploadImage = async ({
  buffer,
  fileName,
  mimeType,
  folder,
}: UploadImageInput): Promise<UploadedImage> => {
  const imageKit = getClient();

  const response = await imageKit.files.upload({
    file: await toFile(buffer, fileName, { type: mimeType }),
    fileName,
    folder,
    useUniqueFileName: true,
  });

  if (!response.url || !response.fileId) {
    throw new Error("ImageKit did not return a file URL.");
  }

  return { url: response.url, fileId: response.fileId };
};

export const deleteImage = async (fileId: string): Promise<void> => {
  await getClient().files.delete(fileId);
};

export const getImageKitFile = async (fileId: string) =>
  getClient().files.get(fileId);

export const getImageKitMetadata = async (fileId: string) =>
  getClient().files.metadata.get(fileId);
