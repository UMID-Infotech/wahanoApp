// wahano-insurance/server/services/imagekitService.ts
//
// Thin wrapper around the official ImageKit Node SDK (@imagekit/nodejs).
// Uploads happen on the server so the private key never reaches the browser.
import ImageKit, { toFile } from "@imagekit/nodejs";
import { env } from "../config/env.js";
export class ImageKitConfigError extends Error {
    constructor() {
        super("ImageKit is not configured. Set IMAGEKIT_PRIVATE_KEY in .env.");
        this.name = "ImageKitConfigError";
    }
}
let client = null;
export const isImageKitConfigured = () => env.IMAGEKIT_PRIVATE_KEY !== "";
const getClient = () => {
    if (!isImageKitConfigured()) {
        throw new ImageKitConfigError();
    }
    client ??= new ImageKit({ privateKey: env.IMAGEKIT_PRIVATE_KEY });
    return client;
};
export const uploadImage = async ({ buffer, fileName, mimeType, folder, }) => {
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
export const deleteImage = async (fileId) => {
    await getClient().files.delete(fileId);
};
//# sourceMappingURL=imagekitService.js.map