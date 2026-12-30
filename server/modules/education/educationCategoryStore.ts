import mongoose from "mongoose";
import {
  EDUCATION_CATEGORY_IDS,
  type EducationCategoryId,
  type ILocalizedText,
} from "./EducationVideo.js";
export interface EducationCategory {
  id: EducationCategoryId;
  label: ILocalizedText;
}
const labels = () =>
  mongoose.connection.collection<{
    _id: string;
    categories: EducationCategory[];
  }>("educationCategorySettings");
const key = { _id: "labels" };
export async function readEducationCategories(): Promise<EducationCategory[]> {
  return (await labels().findOne(key))?.categories ?? [];
}
export async function saveEducationCategories(categories: EducationCategory[]) {
  await labels().updateOne(key, { $set: { categories } }, { upsert: true });
  return categories;
}
export const isEducationCategoryId = (
  value: string,
): value is EducationCategoryId =>
  (EDUCATION_CATEGORY_IDS as readonly string[]).includes(value);
