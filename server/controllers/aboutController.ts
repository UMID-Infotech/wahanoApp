//
// The "About" section of the Safar Suraksha website (English + Hindi + Hinglish).
// There is only one About section, so there is no list / delete — just read and save.
//   Public: GET /api/about          -> getAbout        (website About section)
//   Admin : GET /api/admin/about    -> getAbout        (pre-fills the admin form)
//           PUT /api/admin/about    -> saveAbout       (creates the content the first time, then edits it)
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import AboutSection, {
  ABOUT_CTA_TARGETS,
  ABOUT_LANGUAGES,
  ABOUT_LIMITS,
  ABOUT_SECTION_KEY,
  type IAboutCta,
  type IAboutStat,
  type IAboutText,
} from "../models/AboutSection.js";

const LANGUAGE_LABELS: Record<(typeof ABOUT_LANGUAGES)[number], string> = {
  en: "English",
  hi: "Hindi",
  hinglish: "Hinglish",
};

type ParseResult<T> =
  | { value: T; error?: undefined }
  | { value?: undefined; error: string };

const asRecord = (raw: unknown): Record<string, unknown> =>
  typeof raw === "object" && raw !== null && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};

// Reads { en, hi, hinglish } from the request body and validates the length of each one.
const readLocalizedText = (
  raw: unknown,
  label: string,
  min: number,
  max: number,
): ParseResult<IAboutText> => {
  const source = asRecord(raw);
  const result: Partial<IAboutText> = {};

  for (const language of ABOUT_LANGUAGES) {
    const value = source[language];
    const text = typeof value === "string" ? value.trim() : "";

    if (text.length < min || text.length > max) {
      return {
        error: `${label} (${LANGUAGE_LABELS[language]}) must be between ${min} and ${max} characters.`,
      };
    }

    result[language] = text;
  }

  return { value: result as IAboutText };
};

interface AboutBody {
  eyebrow: IAboutText;
  title: IAboutText;
  description: IAboutText[];
  cta: IAboutCta;
  quote: IAboutText;
  stats: IAboutStat[];
}

const readAboutBody = (
  body: Record<string, unknown>,
): ParseResult<AboutBody> => {
  const eyebrow = readLocalizedText(
    body["eyebrow"],
    "Eyebrow",
    ABOUT_LIMITS.EYEBROW_MIN,
    ABOUT_LIMITS.EYEBROW_MAX,
  );
  if (eyebrow.error !== undefined) return { error: eyebrow.error };

  const title = readLocalizedText(
    body["title"],
    "Title",
    ABOUT_LIMITS.TITLE_MIN,
    ABOUT_LIMITS.TITLE_MAX,
  );
  if (title.error !== undefined) return { error: title.error };

  // Description paragraphs
  const rawDescription = body["description"];

  if (
    !Array.isArray(rawDescription) ||
    rawDescription.length < ABOUT_LIMITS.PARAGRAPHS_MIN ||
    rawDescription.length > ABOUT_LIMITS.PARAGRAPHS_MAX
  ) {
    return {
      error: `Add between ${ABOUT_LIMITS.PARAGRAPHS_MIN} and ${ABOUT_LIMITS.PARAGRAPHS_MAX} description paragraphs.`,
    };
  }

  const description: IAboutText[] = [];

  for (const [index, item] of rawDescription.entries()) {
    const paragraph = readLocalizedText(
      item,
      `Paragraph ${index + 1}`,
      ABOUT_LIMITS.PARAGRAPH_MIN,
      ABOUT_LIMITS.PARAGRAPH_MAX,
    );
    if (paragraph.error !== undefined) return { error: paragraph.error };

    description.push(paragraph.value);
  }

  // Call-to-action button
  const rawCta = asRecord(body["cta"]);
  const ctaLabel = readLocalizedText(
    rawCta["label"],
    "Button label",
    ABOUT_LIMITS.CTA_LABEL_MIN,
    ABOUT_LIMITS.CTA_LABEL_MAX,
  );
  if (ctaLabel.error !== undefined) return { error: ctaLabel.error };

  const targetSection =
    typeof rawCta["targetSection"] === "string"
      ? rawCta["targetSection"]
          .trim()
          .replace(/^insurance-/, "wahano-safar-suraksha-")
      : "";

  if (!(ABOUT_CTA_TARGETS as readonly string[]).includes(targetSection)) {
    return { error: "Choose a valid section for the button to scroll to." };
  }

  // Quote
  const quote = readLocalizedText(
    body["quote"],
    "Quote",
    ABOUT_LIMITS.QUOTE_MIN,
    ABOUT_LIMITS.QUOTE_MAX,
  );
  if (quote.error !== undefined) return { error: quote.error };

  // Stats
  const rawStats = body["stats"];

  if (
    !Array.isArray(rawStats) ||
    rawStats.length < ABOUT_LIMITS.STATS_MIN ||
    rawStats.length > ABOUT_LIMITS.STATS_MAX
  ) {
    return {
      error: `Add between ${ABOUT_LIMITS.STATS_MIN} and ${ABOUT_LIMITS.STATS_MAX} stats.`,
    };
  }

  const stats: IAboutStat[] = [];

  for (const [index, item] of rawStats.entries()) {
    const source = asRecord(item);
    const value =
      typeof source["value"] === "string" ? source["value"].trim() : "";

    if (
      value.length < ABOUT_LIMITS.STAT_VALUE_MIN ||
      value.length > ABOUT_LIMITS.STAT_VALUE_MAX
    ) {
      return {
        error: `Stat ${index + 1} value must be between ${ABOUT_LIMITS.STAT_VALUE_MIN} and ${ABOUT_LIMITS.STAT_VALUE_MAX} characters.`,
      };
    }

    const label = readLocalizedText(
      source["label"],
      `Stat ${index + 1} label`,
      ABOUT_LIMITS.STAT_LABEL_MIN,
      ABOUT_LIMITS.STAT_LABEL_MAX,
    );
    if (label.error !== undefined) return { error: label.error };

    stats.push({ value, label: label.value });
  }

  return {
    value: {
      eyebrow: eyebrow.value,
      title: title.value,
      description,
      cta: { label: ctaLabel.value, targetSection },
      quote: quote.value,
      stats,
    },
  };
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

// GET /api/about        (public — website About section)
// GET /api/admin/about  (admin — pre-fills the form)
// Returns `about: null` when nothing has been saved yet; the website then shows its built-in
// default content (about.json).
export const getAbout: RequestHandler = async (_req, res) => {
  try {
    const about = await AboutSection.findOne({ key: ABOUT_SECTION_KEY });

    if (about?.cta?.targetSection) {
      about.cta.targetSection = about.cta.targetSection.replace(
        /^insurance-/,
        "wahano-safar-suraksha-",
      );
    }
    // Never cache: edits made in the admin panel must show up on the website straight away
    res.set("Cache-Control", "no-store");

    res.status(200).json({
      success: true,
      about,
    });
  } catch (error) {
    console.error("Get about section error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PUT /api/admin/about
// body: { eyebrow, title, description: [...], cta: { label, targetSection }, quote, stats: [...] }
// Creates the About content the first time and replaces it on every later save.
export const saveAbout: RequestHandler = async (req, res) => {
  try {
    const parsed = readAboutBody(asRecord(req.body));

    if (parsed.error !== undefined) {
      res.status(400).json({ success: false, message: parsed.error });
      return;
    }

    const existing = await AboutSection.findOne({ key: ABOUT_SECTION_KEY });
    const isNew = existing === null;

    const about = existing ?? new AboutSection({ key: ABOUT_SECTION_KEY });

    about.set(parsed.value);

    await about.save();

    res.status(isNew ? 201 : 200).json({
      success: true,
      message: isNew
        ? "About section created successfully."
        : "About section updated successfully.",
      about,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message:
          "The About section was just created by someone else. Reload the page and try again.",
      });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message:
          Object.values(error.errors)[0]?.message ??
          "Invalid About section data.",
      });
      return;
    }

    console.error("Save about section error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
