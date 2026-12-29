import { randomUUID } from "node:crypto";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../users/User.js";
import { Profile, Vehicle } from "../operations/models.js";
import { DriverBadge } from "./badgeModel.js";
import { env } from "../../config/env.js";
import { ensurePublicReviewCode } from "../reviews/publicLink.js";
import {
  deleteImage,
  getImageKitFile,
  getImageKitMetadata,
} from "../../integrations/imagekit/imagekitService.js";

export const profileManagement = express.Router();
profileManagement.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const videoTypes = ["video/mp4", "video/quicktime", "video/webm"];
const imageLimit = 5 * 1024 * 1024,
  videoLimit = 30 * 1024 * 1024,
  maxDuration = 60;
const text = (v: unknown, max: number) =>
  typeof v === "string" && v.trim().length <= max ? v.trim() : null;
const mediaReady = () =>
  Boolean(env.IMAGEKIT_PRIVATE_KEY && env.IMAGEKIT_PUBLIC_KEY);
const slotPattern = /^(avatar|photo[0-5]|video)$/;
const slots = ["photo0", "photo1", "photo2", "photo3", "photo4", "photo5"];
const mediaUrl = (input: unknown) => {
  if (typeof input !== "string") return null;
  try {
    const url = new URL(input);
    return url.protocol === "https:" &&
      url.hostname === "ik.imagekit.io" &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
};
export async function readDriverManagementProfile(
  driver: mongoose.Types.ObjectId | string,
  includePublicCode = false,
) {
  const [user, profile, badge, vehicles] = await Promise.all([
    User.findById(driver).select(
      "name email phone driverProfile.birthDate driverProfile.experienceYears driverProfile.city driverProfile.state driverProfile.about driverProfile.photoUrl",
    ),
    Profile.findOne({ driver }).select("vehicle status").lean(),
    DriverBadge.exists({ driver, state: "verified" }),
    Vehicle.find({ driver })
      .select(
        "registration make category model colour seats showRegistration publicPhotos publicVideo",
      )
      .lean(),
  ]);
  if (!user) return null;
  const p = user.driverProfile;
  return {
    name: user.name,
    email: user.email.endsWith("@driver.invalid") ? "" : user.email,
    phone: user.phone ?? "",
    birthDate: p?.birthDate ? p.birthDate.toISOString().slice(0, 10) : "",
    experienceYears: p?.experienceYears ?? null,
    state: p?.state ?? "",
    city: p?.city ?? "",
    about: p?.about ?? "",
    photo: mediaUrl(p?.photoUrl),
    nameLocked: profile?.status === "approved" || Boolean(badge),
    mediaEnabled: mediaReady(),
    ...(includePublicCode
      ? { publicCode: await ensurePublicReviewCode(user._id) }
      : {}),
    vehicles: vehicles.map((v) => ({
      id: String(v._id),
      registration: v.registration,
      make: v.make,
      category: v.category,
      model: v.model ?? "",
      colour: v.colour ?? "",
      seats: v.seats ?? null,
      showRegistration: Boolean(v.showRegistration),
      identityLocked: String(profile?.vehicle) === String(v._id),
      photos: slots.map((slot) => {
        const map = v.publicPhotos;
        const item =
          map instanceof Map
            ? map.get(slot)
            : (map as Record<string, { url: string }> | undefined)?.[slot];
        return mediaUrl(item?.url);
      }),
      video: mediaUrl(v.publicVideo?.url),
    })),
  };
}
profileManagement.get("/", async (req, res) => {
  res.json(await readDriverManagementProfile(req.user!._id, true));
});
profileManagement.post("/", async (req, res) => {
  const driver = req.user!._id,
    b = req.body ?? {};
  const name = text(b.name, 100),
    email = text(b.email, 254),
    state = text(b.state, 100),
    city = text(b.city, 100),
    about = text(b.about, 1000);
  const birth =
    b.birthDate === ""
      ? null
      : typeof b.birthDate === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(b.birthDate)
        ? new Date(b.birthDate + "T00:00:00Z")
        : null;
  const birthValid =
    birth &&
    Number.isFinite(+birth) &&
    birth.toISOString().slice(0, 10) === b.birthDate;
  const now = new Date(),
    oldest = new Date(now),
    youngest = new Date(now);
  oldest.setUTCFullYear(now.getUTCFullYear() - 120);
  youngest.setUTCFullYear(now.getUTCFullYear() - 18);
  if (
    !name ||
    email === null ||
    state === null ||
    city === null ||
    about === null ||
    (email && !/^\S+@\S+\.\S+$/.test(email)) ||
    (b.birthDate !== "" &&
      (!birthValid || birth! > youngest || birth! < oldest)) ||
    (b.experienceYears !== null &&
      (!Number.isInteger(b.experienceYears) ||
        b.experienceYears < 0 ||
        b.experienceYears > 80))
  ) {
    res.status(400).json({
      message: "Check name, email, date of birth and experience (0–80 years).",
    });
    return;
  }
  const user = await User.findById(driver).select("name email");
  if (!user) {
    res.sendStatus(404);
    return;
  }
  if (
    name !== user.name &&
    ((await Profile.exists({ driver, status: "approved" })) ||
      (await DriverBadge.exists({ driver, state: "verified" })))
  ) {
    res.status(409).json({
      message: "Verified identity name changes require admin review.",
    });
    return;
  }
  const set: Record<string, unknown> = {
    name,
    "driverProfile.state": state,
    "driverProfile.city": city,
    "driverProfile.about": about,
    "driverProfile.birthDate": birth,
    "driverProfile.experienceYears": b.experienceYears,
  };
  // Do not clear the account's login email or change phone.
  if (email) set.email = email.toLowerCase();
  try {
    await User.updateOne(
      { _id: driver, role: "driver" },
      { $set: set },
      { runValidators: true },
    );
    res.json(await readDriverManagementProfile(driver, true));
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res.status(409).json({ message: "Email is already registered." });
  }
});
// Fill the temporary OTP account email from the purchase form without
// overwriting an existing email, verification identity, or other profile data.
profileManagement.post("/checkout-contact", async (req, res) => {
  const email = text(req.body?.email, 254)?.toLowerCase();
  const name = text(req.body?.name, 100);
  if (
    !email ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.endsWith("@driver.invalid") ||
    !name
  ) {
    res.status(400).json({ message: "Enter a valid name and email." });
    return;
  }
  const user = await User.findById(req.user!._id).select("name email");
  if (!user) {
    res.sendStatus(404);
    return;
  }
  if (user.email === email) {
    res.json({ success: true });
    return;
  }
  if (!user.email.endsWith("@driver.invalid")) {
    res
      .status(409)
      .json({ message: "Use the registered email for this mobile number." });
    return;
  }
  const set: Record<string, unknown> = { email };
  if (
    user.name === "Driver" &&
    !(await Profile.exists({ driver: user._id, status: "approved" })) &&
    !(await DriverBadge.exists({ driver: user._id, state: "verified" }))
  )
    set.name = name;
  try {
    const updated = await User.updateOne(
      { _id: user._id, email: user.email },
      { $set: set },
      { runValidators: true },
    );
    if (!updated.matchedCount) {
      res
        .status(409)
        .json({ message: "Account details changed. Please reopen checkout." });
      return;
    }
    res.json({ success: true });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    res.status(409).json({ message: "Email is already registered." });
  }
});
profileManagement.post("/vehicle", async (req, res) => {
  const driver = req.user!._id,
    b = req.body ?? {},
    id = b.id;
  const registration = text(b.registration, 20)
      ?.toUpperCase()
      .replace(/\s|-/g, ""),
    make = text(b.make, 80),
    category = text(b.category, 80),
    model = text(b.model, 80),
    colour = text(b.colour, 60);
  if (
    !registration ||
    !/^[A-Z0-9]{4,20}$/.test(registration) ||
    !make ||
    !category ||
    model === null ||
    colour === null ||
    (b.seats !== null &&
      (!Number.isInteger(b.seats) || b.seats < 1 || b.seats > 100)) ||
    typeof b.showRegistration !== "boolean" ||
    (id && !mongoose.isObjectIdOrHexString(id))
  ) {
    res.status(400).json({ message: "Enter valid vehicle details." });
    return;
  }
  const values = {
    registration,
    make,
    category,
    model,
    colour,
    seats: b.seats,
    showRegistration: b.showRegistration,
  };
  try {
    if (id) {
      const old = await Vehicle.findOne({ _id: id, driver }).select(
        "registration make category",
      );
      if (!old) {
        res.sendStatus(404);
        return;
      }
      if (
        (old.registration !== registration ||
          old.make !== make ||
          old.category !== category) &&
        (await Profile.exists({ driver, vehicle: id }))
      ) {
        res.status(409).json({
          message:
            "Vehicle identity is linked to verification. Contact admin to change it.",
        });
        return;
      }
      await Vehicle.updateOne(
        { _id: id, driver },
        { $set: values },
        { runValidators: true },
      );
    } else await Vehicle.create({ driver, ...values });
    res.json(await readDriverManagementProfile(driver, true));
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res.status(409).json({ message: "Vehicle registration already exists." });
  }
});

const recent = new Map<string, { until: number; count: number }>();
function allowUpload(driver: string) {
  const now = Date.now();
  for (const [key, row] of recent) if (row.until <= now) recent.delete(key);
  const row = recent.get(driver) ?? { until: now + 10 * 60 * 1000, count: 0 };
  if (row.count >= 20) return false;
  row.count++;
  recent.set(driver, row);
  return true;
}
async function target(
  driver: mongoose.Types.ObjectId,
  vehicle: unknown,
  slot: unknown,
) {
  if (typeof slot !== "string" || !slotPattern.test(slot)) return null;
  if (slot === "avatar")
    return vehicle == null || vehicle === "" ? { slot, vehicle: null } : null;
  if (
    typeof vehicle !== "string" ||
    !mongoose.isObjectIdOrHexString(vehicle) ||
    !(await Vehicle.exists({ _id: vehicle, driver }))
  )
    return null;
  return { slot, vehicle };
}
const audience = "wahano-profile-media";
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};
profileManagement.post("/media/authorize", async (req, res) => {
  const driver = req.user!._id,
    b = req.body ?? {},
    t = await target(driver, b.vehicle, b.slot);
  if (!t) {
    res.sendStatus(404);
    return;
  }
  if (!mediaReady()) {
    res.status(503).json({
      message: "ImageKit upload is not configured in this environment.",
    });
    return;
  }
  const allowed = t.slot === "video" ? videoTypes : photoTypes,
    limit = t.slot === "video" ? videoLimit : imageLimit;
  if (
    !allowed.includes(b.mime) ||
    !Number.isSafeInteger(b.size) ||
    b.size < 1 ||
    b.size > limit
  ) {
    res.status(400).json({ message: "Unsupported file type or size." });
    return;
  }
  if (!allowUpload(String(driver))) {
    res.status(429).json({ message: "Too many uploads. Try again later." });
    return;
  }
  const folder =
    "/wahano/driver-profile/" + driver + "/" + (t.vehicle ?? "avatar");
  const fileName = randomUUID() + "." + extensions[b.mime];
  const fields = {
    folder,
    fileName,
    useUniqueFileName: "false",
    overwriteFile: "false",
    isPrivateFile: "false",
    checks:
      '"file.mime" IN ' +
      JSON.stringify(allowed) +
      ' AND "file.size" <= ' +
      limit,
  };
  const token = jwt.sign(fields, env.IMAGEKIT_PRIVATE_KEY, {
    expiresIn: 300,
    header: { alg: "HS256", typ: "JWT", kid: env.IMAGEKIT_PUBLIC_KEY },
  });
  const ticket = jwt.sign(
    { ...t, expectedPath: folder + "/" + fileName },
    env.JWT_SECRET,
    { expiresIn: 900, audience, subject: String(driver) },
  );
  res.json({
    url: "https://upload.imagekit.io/api/v2/files/upload",
    fields: { ...fields, token },
    ticket,
  });
});
async function replaceMedia(
  driver: mongoose.Types.ObjectId,
  t: { slot: string; vehicle: string | null },
  next: {
    url: string;
    fileId: string;
    mime?: string;
    size?: number;
    duration?: number;
  } | null,
) {
  const fields =
    t.slot === "avatar"
      ? ["driverProfile.photoUrl", "driverProfile.photoFileId"]
      : [t.slot === "video" ? "publicVideo" : "publicPhotos." + t.slot];
  let oldId: string | undefined;
  if (t.slot === "avatar") {
    // Read atomic pre-image: never trust a client-provided fileId for deletion.
    const old = await User.findOneAndUpdate(
      { _id: driver, role: "driver" },
      next
        ? {
            $set: {
              [fields[0]!]: next.url,
              [fields[1]!]: next.fileId,
              "driverProfile.photoMime": next.mime,
              "driverProfile.photoSize": next.size,
            },
          }
        : {
            $unset: {
              [fields[0]!]: 1,
              [fields[1]!]: 1,
              "driverProfile.photoMime": 1,
              "driverProfile.photoSize": 1,
            },
          },
      { returnDocument: "before" },
    ).select("+driverProfile.photoFileId");
    if (!old) return false;
    oldId = old.driverProfile?.photoFileId;
  } else {
    const field = fields[0]!;
    const old = await Vehicle.findOneAndUpdate(
      { _id: t.vehicle, driver },
      next ? { $set: { [field]: next } } : { $unset: { [field]: 1 } },
      { returnDocument: "before" },
    ).select("publicPhotos publicVideo");
    if (!old) return false;
    oldId =
      t.slot === "video"
        ? old.publicVideo?.fileId
        : old.publicPhotos?.get(t.slot)?.fileId;
  }
  if (oldId && oldId !== next?.fileId && mediaReady())
    await deleteImage(oldId).catch(() =>
      console.warn("Previously detached public media could not be deleted."),
    );
  return true;
}
profileManagement.post("/media/complete", async (req, res) => {
  const driver = req.user!._id,
    b = req.body ?? {};
  if (!mediaReady()) {
    res.sendStatus(503);
    return;
  }
  if (
    typeof b.fileId !== "string" ||
    !/^[a-zA-Z0-9_-]{8,100}$/.test(b.fileId) ||
    typeof b.ticket !== "string"
  ) {
    res.sendStatus(400);
    return;
  }
  let ticket: jwt.JwtPayload;
  try {
    ticket = jwt.verify(b.ticket, env.JWT_SECRET, {
      audience,
      subject: String(driver),
      algorithms: ["HS256"],
    }) as jwt.JwtPayload;
  } catch {
    res.status(400).json({ message: "Upload authorization expired." });
    return;
  }
  const t = await target(driver, ticket.vehicle, ticket.slot);
  if (!t) {
    res.sendStatus(404);
    return;
  }
  let file;
  try {
    file = await getImageKitFile(b.fileId);
  } catch {
    res
      .status(502)
      .json({ message: "Could not verify uploaded ImageKit file." });
    return;
  }
  // Only a file uploaded with this driver's exact signed path can be attached.
  if (file.filePath !== ticket.expectedPath || file.fileId !== b.fileId) {
    res.status(403).json({
      message:
        "Uploaded file path does not match this vehicle or upload authorization.",
    });
    return;
  }
  const url = mediaUrl(file.url),
    video = t.slot === "video",
    allowed = video ? videoTypes : photoTypes,
    limit = video ? videoLimit : imageLimit;
  // File details may omit MIME or video duration. Read provider metadata
  // for the verified file ID, never trust the client's claimed file type.
  let mime = file.mime,
    size = file.size,
    duration = file.duration;
  if (!mime || !size || (video && !duration)) {
    try {
      const metadata = await getImageKitMetadata(b.fileId);
      const format = metadata.format?.toLowerCase();
      const verifiedTypes: Record<string, string> = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        mp4: "video/mp4",
        mov: "video/quicktime",
        webm: "video/webm",
      };
      mime ||= format ? verifiedTypes[format] : undefined;
      size ||= metadata.size;
      duration ||= metadata.duration;
    } catch {
      res.status(502).json({
        message:
          "ImageKit received the file but could not verify its metadata. Try again.",
      });
      return;
    }
  }
  if (!mime || !size || (video && !duration)) {
    res.status(502).json({
      message:
        "ImageKit file metadata is incomplete. Try again after the file is processed.",
    });
    return;
  }
  if (
    !url ||
    file.isPrivateFile ||
    file.isPublished === false ||
    !mime ||
    !allowed.includes(mime) ||
    !size ||
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > limit ||
    (video &&
      (!duration ||
        !Number.isFinite(duration) ||
        duration < 0 ||
        duration > maxDuration))
  ) {
    // Only delete an already verified, driver-scoped file for definitive validation failure.
    await deleteImage(b.fileId).catch(() => {});
    res.status(400).json({
      message:
        "ImageKit file verification failed: check supported format, size and video duration (up to 60 seconds).",
    });
    return;
  }
  if (
    !(await replaceMedia(driver, t, {
      url,
      fileId: b.fileId,
      mime,
      size,
      duration,
    }))
  ) {
    res.sendStatus(404);
    return;
  }
  res.json(await readDriverManagementProfile(driver, true));
});
profileManagement.post("/media/remove", async (req, res) => {
  const driver = req.user!._id,
    b = req.body ?? {},
    t = await target(driver, b.vehicle, b.slot);
  if (!t || !(await replaceMedia(driver, t, null))) {
    res.sendStatus(404);
    return;
  }
  res.json(await readDriverManagementProfile(driver, true));
});
