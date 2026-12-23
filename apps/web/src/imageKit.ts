import { assetUrl, iconPath } from "../../../packages/theme/driver";

export const imageKitAsset = (path: string) =>
  assetUrl(import.meta.env["IMAGEKIT_URL_ENDPOINT"] || "", path);
export const imageKitIcon = (name: string) => imageKitAsset(iconPath(name));
