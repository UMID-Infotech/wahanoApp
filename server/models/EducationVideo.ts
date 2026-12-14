// wahano-insurance/server/models/EducationVideo.ts
//
// One document per video in the /insurance "Learn / Education" section.
// The fields mirror the objects inside "videos" in
// src/insurance/data/home/education.json:
//
//   id, category, episode, duration,
//   title / description / meta  -> { hinglish, hi, en }
//   youtubeUrl, thumbnail
//
// `thumbnail` is the featured image URL (stored in ImageKit for videos added from
// the admin panel). `thumbnailFileId` is the ImageKit file id, kept so the image
// can be deleted from ImageKit when the video is deleted.
//
// NOTE: the section-level keys of education.json (eyebrow, title, description,
// categories) are NOT stored per video, so they stay in the JSON file.

import mongoose, { type HydratedDocument, type Model } from "mongoose";

// Keep in sync with the category ids in src/insurance/data/home/education.json
// (everything except "all").
export const EDUCATION_CATEGORY_IDS = [
  "protection",
  "benefits",
  "claim-process",
  "real-stories",
] as const;

export type EducationCategoryId = (typeof EDUCATION_CATEGORY_IDS)[number];

export interface ILocalizedText {
  hinglish: string;
  hi: string;
  en: string;
}

export interface IEducationVideo {
  id: string; // URL-safe slug, e.g. "wahano-introduction" (unique)
  category: EducationCategoryId;
  episode: number;
  duration: string; // "mm:ss", e.g. "02:15"
  title: ILocalizedText;
  description: ILocalizedText;
  meta: ILocalizedText;
  youtubeUrl: string;
  thumbnail: string;
  thumbnailFileId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type EducationVideoModel = Model<IEducationVideo>;

export type EducationVideoDocument = HydratedDocument<IEducationVideo>;

export const EDUCATION_LIMITS = Object.freeze({
  ID_MAX: 80,
  TITLE_MAX: 150,
  DESCRIPTION_MAX: 300,
  META_MAX: 80,
  EPISODE_MIN: 1,
  EPISODE_MAX: 9999,
});

export const EDUCATION_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const EDUCATION_DURATION_PATTERN = /^\d{1,3}:[0-5]\d$/;

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

// Accepts the same link shapes the website player understands:
//   https://www.youtube.com/watch?v=ID, https://youtu.be/ID, https://www.youtube.com/embed/ID
export const isYouTubeUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!YOUTUBE_HOSTS.has(url.hostname)) return false;

    if (url.hostname === "youtu.be") {
      return url.pathname.length > 1;
    }

    return (
      Boolean(url.searchParams.get("v")) || url.pathname.startsWith("/embed/")
    );
  } catch {
    return false;
  }
};

const localizedTextSchema = (label: string, maxlength: number) =>
  new mongoose.Schema<ILocalizedText>(
    {
      hinglish: {
        type: String,
        required: [true, `${label} (Hinglish) is required.`],
        trim: true,
        maxlength,
      },
      hi: {
        type: String,
        required: [true, `${label} (Hindi) is required.`],
        trim: true,
        maxlength,
      },
      en: {
        type: String,
        required: [true, `${label} (English) is required.`],
        trim: true,
        maxlength,
      },
    },
    { _id: false },
  );

const educationVideoSchema = new mongoose.Schema<
  IEducationVideo,
  EducationVideoModel
>(
  {
    // Same key as education.json. Defining `id` makes Mongoose use it as a normal
    // field instead of its default virtual `id` (the _id as a string).
    id: {
      type: String,
      required: [true, "Video id is required."],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: EDUCATION_LIMITS.ID_MAX,
      match: [
        EDUCATION_ID_PATTERN,
        "Video id may only contain lowercase letters, numbers and hyphens.",
      ],
    },

    category: {
      type: String,
      required: [true, "Category is required."],
      enum: {
        values: EDUCATION_CATEGORY_IDS,
        message: "Invalid category.",
      },
      index: true,
    },

    episode: {
      type: Number,
      required: [true, "Episode number is required."],
      min: EDUCATION_LIMITS.EPISODE_MIN,
      max: EDUCATION_LIMITS.EPISODE_MAX,
      validate: {
        validator: Number.isInteger,
        message: "Episode must be a whole number.",
      },
    },

    duration: {
      type: String,
      required: [true, "Duration is required."],
      trim: true,
      match: [
        EDUCATION_DURATION_PATTERN,
        "Duration must look like 02:15 (mm:ss).",
      ],
    },

    title: {
      type: localizedTextSchema("Title", EDUCATION_LIMITS.TITLE_MAX),
      required: true,
    },

    description: {
      type: localizedTextSchema(
        "Description",
        EDUCATION_LIMITS.DESCRIPTION_MAX,
      ),
      required: true,
    },

    meta: {
      type: localizedTextSchema("Meta", EDUCATION_LIMITS.META_MAX),
      required: true,
    },

    youtubeUrl: {
      type: String,
      required: [true, "YouTube URL is required."],
      trim: true,
      validate: {
        validator: isYouTubeUrl,
        message: "Enter a valid YouTube video URL.",
      },
    },

    // Featured image URL (ImageKit URL, or a plain image URL for imported videos)
    thumbnail: {
      type: String,
      required: [true, "Featured image is required."],
      trim: true,
    },

    // ImageKit file id — only set for images uploaded through the admin panel
    thumbnailFileId: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

educationVideoSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, thumbnailFileId: _fileId, ...safeVideo } = ret;
    return safeVideo;
  },
});

const EducationVideo = mongoose.model<IEducationVideo, EducationVideoModel>(
  "EducationVideo",
  educationVideoSchema,
);

export default EducationVideo;
