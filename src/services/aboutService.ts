// wahano-insurance/src/services/aboutService.ts
//
// The About section of the insurance website. Every text is stored in
// English (en), Hindi (hi) and Hinglish (hinglish).
import { apiRequest } from "./api";

export interface AboutText {
  en: string;
  hi: string;
  hinglish: string;
}

export interface AboutCta {
  label: AboutText;
  // id of the page section the button scrolls to, e.g. "insurance-plans"
  targetSection: string;
}

export interface AboutStat {
  value: string;
  label: AboutText;
}

// What the admin edits and what the website shows
export interface AboutInput {
  eyebrow: AboutText;
  title: AboutText;
  description: AboutText[];
  cta: AboutCta;
  quote: AboutText;
  stats: AboutStat[];
}

// A saved About section (database document)
export interface About extends AboutInput {
  _id: string;
  key: string;
  createdAt: string;
  updatedAt: string;
}

interface AboutResponse {
  success: boolean;
  message?: string;
  // null = nothing saved yet
  about: About | null;
}

// Public — used by the website About section (src/insurance/sections/AboutSection.tsx).
// Resolves to null when the admin has not saved any About content yet.
export const getAbout = async (): Promise<About | null> => {
  const data = await apiRequest<AboutResponse>("/api/about");

  return data.about;
};

// Admin — pre-fills the /admin/about form. Resolves to null when nothing is saved yet.
export const getAdminAbout = async (): Promise<About | null> => {
  const data = await apiRequest<AboutResponse>("/api/admin/about");

  return data.about;
};

// Admin — creates the About section the first time and edits it afterwards
export const saveAbout = async (input: AboutInput): Promise<About> => {
  const data = await apiRequest<AboutResponse & { about: About }>(
    "/api/admin/about",
    {
      method: "PUT",
      body: input,
    },
  );

  return data.about;
};
