// wahano-insurance/server/seed/seedEducation.ts
//
// Standalone script that imports the videos from
// src/insurance/data/home/education.json into the "educationvideos" collection.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npm run seed:education
//
// Safe to re-run: videos are matched by their `id`. Existing videos are left
// untouched (so edits / deletions made from the admin panel are not overwritten
// by old JSON content), and only missing ones are inserted.
//
// The thumbnails in the JSON are kept as the plain image URLs already in the
// file (YouTube thumbnails). Only videos added from the admin panel are uploaded
// to ImageKit.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import EducationVideo, {
  type IEducationVideo,
} from "../models/EducationVideo.js";

type EducationJsonVideo = Pick<
  IEducationVideo,
  | "id"
  | "category"
  | "episode"
  | "duration"
  | "title"
  | "description"
  | "meta"
  | "youtubeUrl"
  | "thumbnail"
>;

interface EducationJson {
  videos: EducationJsonVideo[];
}

const EDUCATION_JSON_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src/insurance/data/home/education.json",
);

const readEducationJson = (): EducationJson => {
  const parsed = JSON.parse(
    readFileSync(EDUCATION_JSON_PATH, "utf-8"),
  ) as Partial<EducationJson>;

  if (!Array.isArray(parsed.videos)) {
    throw new Error(`"videos" array not found in ${EDUCATION_JSON_PATH}`);
  }

  return parsed as EducationJson;
};

const seedEducation = async (): Promise<void> => {
  try {
    const { videos } = readEducationJson();

    await connectDB();

    let created = 0;
    let skipped = 0;

    for (const video of videos) {
      const exists = await EducationVideo.exists({ id: video.id });

      if (exists) {
        console.log(`Skipped (already exists): ${video.id}`);
        skipped += 1;
        continue;
      }

      await EducationVideo.create({
        id: video.id,
        category: video.category,
        episode: video.episode,
        duration: video.duration,
        title: video.title,
        description: video.description,
        meta: video.meta,
        youtubeUrl: video.youtubeUrl,
        thumbnail: video.thumbnail,
      });

      created += 1;
      console.log(`Created: ${video.id}`);
    }

    console.log(
      `\nDone. Created: ${created}, skipped: ${skipped}, total in file: ${videos.length}`,
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(
      "Error seeding education videos:",
      error instanceof Error ? error.message : error,
    );
    await mongoose.disconnect();
    process.exit(1);
  }
};

void seedEducation();
