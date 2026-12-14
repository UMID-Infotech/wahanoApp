import mongoose from "mongoose";
import EducationVideo, { EDUCATION_CATEGORY_IDS, EDUCATION_DURATION_PATTERN, EDUCATION_ID_PATTERN, EDUCATION_LIMITS, isYouTubeUrl, } from "./EducationVideo.js";
import { ImageKitConfigError, deleteImage, isImageKitConfigured, uploadImage, } from "../../integrations/imagekit/imagekitService.js";
const IMAGEKIT_FOLDER = "/vahano/safar-suraksha/education";
class ValidationError extends Error {
}
const slugify = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
const generateUniqueId = async (title) => {
    const base = slugify(title) || "video";
    let candidate = base;
    let counter = 2;
    while (await EducationVideo.exists({ id: candidate })) {
        candidate = `${base}-${counter}`;
        counter += 1;
    }
    return candidate;
};
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
// Reads { hinglish, hi, en } and makes sure all three are filled in.
const readLocalized = (value, label, max) => {
    const record = asRecord(value);
    const result = {
        hinglish: readString(record["hinglish"]),
        hi: readString(record["hi"]),
        en: readString(record["en"]),
    };
    const languages = [
        ["hinglish", "Hinglish"],
        ["hi", "Hindi"],
        ["en", "English"],
    ];
    for (const [key, languageName] of languages) {
        if (!result[key]) {
            throw new ValidationError(`${label} (${languageName}) is required.`);
        }
        if (result[key].length > max) {
            throw new ValidationError(`${label} (${languageName}) must be ${max} characters or less.`);
        }
    }
    return result;
};
// GET /api/education        (public — used by the /wahano-safar-suraksha Education section)
// GET /api/admin/education  (admin — used by the admin table)
export const getEducationVideos = async (_req, res) => {
    try {
        const videos = await EducationVideo.find().sort({
            episode: 1,
            createdAt: 1,
        });
        res.status(200).json({
            success: true,
            videos,
        });
    }
    catch (error) {
        console.error("Get education videos error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// POST /api/admin/education   (multipart/form-data: "data" = JSON string, "thumbnail" = image)
export const createEducationVideo = async (req, res) => {
    let uploadedFileId = "";
    try {
        // ---- 1. Read + validate the text fields ----
        let body;
        try {
            body = asRecord(JSON.parse(readString(req.body?.["data"])));
        }
        catch {
            throw new ValidationError("Invalid form data.");
        }
        const title = readLocalized(body["title"], "Title", EDUCATION_LIMITS.TITLE_MAX);
        const description = readLocalized(body["description"], "Description", EDUCATION_LIMITS.DESCRIPTION_MAX);
        const meta = readLocalized(body["meta"], "Meta", EDUCATION_LIMITS.META_MAX);
        const category = readString(body["category"]);
        if (!EDUCATION_CATEGORY_IDS.includes(category)) {
            throw new ValidationError("Please choose a valid category.");
        }
        const episode = Number(body["episode"]);
        if (!Number.isInteger(episode) ||
            episode < EDUCATION_LIMITS.EPISODE_MIN ||
            episode > EDUCATION_LIMITS.EPISODE_MAX) {
            throw new ValidationError("Episode must be a whole number of 1 or more.");
        }
        const duration = readString(body["duration"]);
        if (!EDUCATION_DURATION_PATTERN.test(duration)) {
            throw new ValidationError("Duration must look like 02:15 (mm:ss).");
        }
        const youtubeUrl = readString(body["youtubeUrl"]);
        if (!isYouTubeUrl(youtubeUrl)) {
            throw new ValidationError("Enter a valid YouTube video URL.");
        }
        const providedId = readString(body["id"]).toLowerCase();
        if (providedId &&
            (providedId.length > EDUCATION_LIMITS.ID_MAX ||
                !EDUCATION_ID_PATTERN.test(providedId))) {
            throw new ValidationError("ID may only contain lowercase letters, numbers and hyphens.");
        }
        const file = req.file;
        if (!file) {
            throw new ValidationError("Featured image is required.");
        }
        if (!isImageKitConfigured()) {
            throw new ImageKitConfigError();
        }
        // ---- 2. Make sure the id is free (before uploading anything) ----
        if (providedId && (await EducationVideo.exists({ id: providedId }))) {
            res.status(409).json({
                success: false,
                message: "A video with this id already exists.",
            });
            return;
        }
        const id = providedId || (await generateUniqueId(title.en));
        // ---- 3. Upload the featured image to ImageKit ----
        const uploaded = await uploadImage({
            buffer: file.buffer,
            fileName: `${id}-${file.originalname}`.replace(/[^a-zA-Z0-9._-]/g, "-"),
            mimeType: file.mimetype,
            folder: IMAGEKIT_FOLDER,
        });
        uploadedFileId = uploaded.fileId;
        // ---- 4. Save to MongoDB ----
        const video = await EducationVideo.create({
            id,
            category: category,
            episode,
            duration,
            title,
            description,
            meta,
            youtubeUrl,
            thumbnail: uploaded.url,
            thumbnailFileId: uploaded.fileId,
        });
        res.status(201).json({
            success: true,
            message: "Video created successfully.",
            video,
        });
    }
    catch (error) {
        // Don't leave an orphan image in ImageKit if saving to the database failed
        if (uploadedFileId) {
            await deleteImage(uploadedFileId).catch((cleanupError) => {
                console.error("Could not clean up uploaded image:", cleanupError);
            });
        }
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (error instanceof ImageKitConfigError) {
            console.error(error.message);
            res.status(500).json({
                success: false,
                message: "Image storage is not configured on the server.",
            });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "A video with this id already exists.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid video data.",
            });
            return;
        }
        console.error("Create education video error:", error);
        res.status(500).json({
            success: false,
            message: uploadedFileId
                ? "Internal server error."
                : "Image upload or save failed.",
        });
    }
};
// GET /api/admin/education/:id   (admin — one video, used to pre-fill the edit form; :id is the MongoDB _id)
export const getEducationVideoById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid video id.",
            });
            return;
        }
        const video = await EducationVideo.findById(id);
        if (!video) {
            res.status(404).json({
                success: false,
                message: "Video not found.",
            });
            return;
        }
        res.status(200).json({
            success: true,
            video,
        });
    }
    catch (error) {
        console.error("Get education video error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PUT /api/admin/education/:id   (:id is the MongoDB _id)
// multipart/form-data: "data" = JSON string (same fields as create),
// "thumbnail" = image (optional — only to replace the current featured image)
export const updateEducationVideo = async (req, res) => {
    let uploadedFileId = ""; // new image — removed again if saving fails
    let replacedFileId = ""; // old image — removed after saving succeeds
    try {
        const { id: videoDocId } = req.params;
        if (!videoDocId || !mongoose.isValidObjectId(videoDocId)) {
            throw new ValidationError("Invalid video id.");
        }
        const video = await EducationVideo.findById(videoDocId);
        if (!video) {
            res.status(404).json({
                success: false,
                message: "Video not found.",
            });
            return;
        }
        // ---- 1. Read + validate the text fields (same rules as create) ----
        let body;
        try {
            body = asRecord(JSON.parse(readString(req.body?.["data"])));
        }
        catch {
            throw new ValidationError("Invalid form data.");
        }
        const title = readLocalized(body["title"], "Title", EDUCATION_LIMITS.TITLE_MAX);
        const description = readLocalized(body["description"], "Description", EDUCATION_LIMITS.DESCRIPTION_MAX);
        const meta = readLocalized(body["meta"], "Meta", EDUCATION_LIMITS.META_MAX);
        const category = readString(body["category"]);
        if (!EDUCATION_CATEGORY_IDS.includes(category)) {
            throw new ValidationError("Please choose a valid category.");
        }
        const episode = Number(body["episode"]);
        if (!Number.isInteger(episode) ||
            episode < EDUCATION_LIMITS.EPISODE_MIN ||
            episode > EDUCATION_LIMITS.EPISODE_MAX) {
            throw new ValidationError("Episode must be a whole number of 1 or more.");
        }
        const duration = readString(body["duration"]);
        if (!EDUCATION_DURATION_PATTERN.test(duration)) {
            throw new ValidationError("Duration must look like 02:15 (mm:ss).");
        }
        const youtubeUrl = readString(body["youtubeUrl"]);
        if (!isYouTubeUrl(youtubeUrl)) {
            throw new ValidationError("Enter a valid YouTube video URL.");
        }
        // Blank id keeps the current one. A changed id must be valid and not used by another video.
        const providedId = readString(body["id"]).toLowerCase();
        const newId = providedId || video.id;
        if (newId !== video.id) {
            if (newId.length > EDUCATION_LIMITS.ID_MAX ||
                !EDUCATION_ID_PATTERN.test(newId)) {
                throw new ValidationError("ID may only contain lowercase letters, numbers and hyphens.");
            }
            if (await EducationVideo.exists({ id: newId, _id: { $ne: video._id } })) {
                res.status(409).json({
                    success: false,
                    message: "A video with this id already exists.",
                });
                return;
            }
        }
        const file = req.file;
        if (file && !isImageKitConfigured()) {
            throw new ImageKitConfigError();
        }
        // ---- 2. Upload the replacement image (only when one was sent) ----
        let thumbnailUrl = video.thumbnail;
        let thumbnailFileId = video.thumbnailFileId;
        if (file) {
            const uploaded = await uploadImage({
                buffer: file.buffer,
                fileName: `${newId}-${file.originalname}`.replace(/[^a-zA-Z0-9._-]/g, "-"),
                mimeType: file.mimetype,
                folder: IMAGEKIT_FOLDER,
            });
            uploadedFileId = uploaded.fileId;
            replacedFileId = video.thumbnailFileId ?? "";
            thumbnailUrl = uploaded.url;
            thumbnailFileId = uploaded.fileId;
        }
        // ---- 3. Apply the changes ----
        video.set({
            id: newId,
            category: category,
            episode,
            duration,
            title,
            description,
            meta,
            youtubeUrl,
            thumbnail: thumbnailUrl,
            thumbnailFileId,
        });
        await video.save();
        // The old image is no longer used. A failure here should not undo the update.
        if (replacedFileId) {
            await deleteImage(replacedFileId).catch((cleanupError) => {
                console.error("Could not delete replaced image from ImageKit:", cleanupError);
            });
        }
        res.status(200).json({
            success: true,
            message: "Video updated successfully.",
            video,
        });
    }
    catch (error) {
        // Don't leave an orphan image in ImageKit if saving to the database failed
        if (uploadedFileId) {
            await deleteImage(uploadedFileId).catch((cleanupError) => {
                console.error("Could not clean up uploaded image:", cleanupError);
            });
        }
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (error instanceof ImageKitConfigError) {
            console.error(error.message);
            res.status(500).json({
                success: false,
                message: "Image storage is not configured on the server.",
            });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({
                success: false,
                message: "A video with this id already exists.",
            });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid video data.",
            });
            return;
        }
        console.error("Update education video error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// DELETE /api/admin/education/:id   (:id is the MongoDB _id)
export const deleteEducationVideo = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid video id.",
            });
            return;
        }
        const deleted = await EducationVideo.findByIdAndDelete(id);
        if (!deleted) {
            res.status(404).json({
                success: false,
                message: "Video not found.",
            });
            return;
        }
        // Remove the image from ImageKit too (only images uploaded from the admin panel have a file id).
        // A failure here should not undo the delete, so it is only logged.
        if (deleted.thumbnailFileId) {
            await deleteImage(deleted.thumbnailFileId).catch((cleanupError) => {
                console.error("Could not delete image from ImageKit:", cleanupError);
            });
        }
        res.status(200).json({
            success: true,
            message: "Video deleted successfully.",
        });
    }
    catch (error) {
        console.error("Delete education video error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
//# sourceMappingURL=educationController.js.map