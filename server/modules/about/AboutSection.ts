//
// The "About Wahano Protection" section of the Safar Suraksha website
// (apps/web/src/features/website/safar-suraksha/sections/AboutSection.tsx), managed from /admin/about.
//
// There is only ONE About section on the page, so this collection holds a single document
// (identified by the fixed `key` "home"). The admin edits that document; it is created the first
// time it is saved (or by `npm run seed:about`).
//
// The shape mirrors the old static file apps/web/src/shared/data/about.json:
//
//   {
//     "eyebrow":     { "en": "...", "hi": "...", "hinglish": "..." },
//     "title":       { "en": "...", "hi": "...", "hinglish": "..." },
//     "description": [ { "en": "...", "hi": "...", "hinglish": "..." }, ... ],
//     "cta":         { "label": { ... }, "targetSection": "wahano-safar-suraksha-plans" },
//     "quote":       { "en": "...", "hi": "...", "hinglish": "..." },
//     "stats":       [ { "value": "24×7", "label": { ... } }, ... ]
//   }
//
// createdAt / updatedAt are added automatically by Mongoose.

import mongoose, { type HydratedDocument, type Model } from "mongoose";

export const ABOUT_LANGUAGES = ["en", "hi", "hinglish"] as const;

export type AboutLanguage = (typeof ABOUT_LANGUAGES)[number];

export interface IAboutText {
  en: string;
  hi: string;
  hinglish: string;
}

export interface IAboutCta {
  label: IAboutText;
  targetSection: string; // id of the page section the button scrolls to, e.g. "wahano-safar-suraksha-plans"
}

export interface IAboutStat {
  value: string; // shown big, e.g. "24×7", "100%"
  label: IAboutText;
}

export interface IAboutSection {
  key: string; // always "home" — keeps the collection to one document
  eyebrow: IAboutText;
  title: IAboutText;
  description: IAboutText[];
  cta: IAboutCta;
  quote: IAboutText;
  stats: IAboutStat[];
  createdAt: Date;
  updatedAt: Date;
}

export type AboutSectionModel = Model<IAboutSection>;

export type AboutSectionDocument = HydratedDocument<IAboutSection>;

// The one and only About document
export const ABOUT_SECTION_KEY = "home";

// Sections of /wahano-safar-suraksha the About button can scroll to. Keep in sync with the dropdown in
// apps/web/src/features/admin/components/AboutForm.tsx (and the `id` attributes of the sections).
export const ABOUT_CTA_TARGETS = [
  "wahano-safar-suraksha-plans",
  "wahano-safar-suraksha-education",
  "wahano-safar-suraksha-home",
  "wahano-safar-suraksha-about",
  "wahano-safar-suraksha-faq",
  "callback-request",
] as const;

export const ABOUT_LIMITS = Object.freeze({
  EYEBROW_MIN: 2,
  EYEBROW_MAX: 100,
  TITLE_MIN: 5,
  TITLE_MAX: 200,
  PARAGRAPH_MIN: 10,
  PARAGRAPH_MAX: 1000,
  PARAGRAPHS_MIN: 1,
  PARAGRAPHS_MAX: 6,
  CTA_LABEL_MIN: 2,
  CTA_LABEL_MAX: 80,
  QUOTE_MIN: 10,
  QUOTE_MAX: 500,
  STAT_VALUE_MIN: 1,
  STAT_VALUE_MAX: 20,
  STAT_LABEL_MIN: 2,
  STAT_LABEL_MAX: 80,
  STATS_MIN: 1,
  STATS_MAX: 8,
});

// Schema for one { en, hi, hinglish } text. Each language is required and length-checked.
const createLocalizedSchema = (label: string, min: number, max: number) => {
  const field = (language: string) => ({
    type: String,
    required: [true, `${label} (${language}) is required.`] as [
      boolean,
      string,
    ],
    trim: true,
    minlength: [
      min,
      `${label} (${language}) must be at least ${min} characters.`,
    ] as [number, string],
    maxlength: [
      max,
      `${label} (${language}) must be at most ${max} characters.`,
    ] as [number, string],
  });

  return new mongoose.Schema<IAboutText>(
    {
      en: field("English"),
      hi: field("Hindi"),
      hinglish: field("Hinglish"),
    },
    { _id: false },
  );
};

const ctaSchema = new mongoose.Schema<IAboutCta>(
  {
    label: {
      type: createLocalizedSchema(
        "Button label",
        ABOUT_LIMITS.CTA_LABEL_MIN,
        ABOUT_LIMITS.CTA_LABEL_MAX,
      ),
      required: true,
    },
    targetSection: {
      type: String,
      required: [true, "Button target section is required."],
      trim: true,
      enum: {
        values: [...ABOUT_CTA_TARGETS],
        message: "Button target section is not valid.",
      },
      default: "wahano-safar-suraksha-plans",
    },
  },
  { _id: false },
);

const statSchema = new mongoose.Schema<IAboutStat>(
  {
    value: {
      type: String,
      required: [true, "Stat value is required."],
      trim: true,
      minlength: [ABOUT_LIMITS.STAT_VALUE_MIN, "Stat value is required."],
      maxlength: [
        ABOUT_LIMITS.STAT_VALUE_MAX,
        `Stat value must be at most ${ABOUT_LIMITS.STAT_VALUE_MAX} characters.`,
      ],
    },
    label: {
      type: createLocalizedSchema(
        "Stat label",
        ABOUT_LIMITS.STAT_LABEL_MIN,
        ABOUT_LIMITS.STAT_LABEL_MAX,
      ),
      required: true,
    },
  },
  { _id: false },
);

const aboutSectionSchema = new mongoose.Schema<
  IAboutSection,
  AboutSectionModel
>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: ABOUT_SECTION_KEY,
      immutable: true,
    },

    eyebrow: {
      type: createLocalizedSchema(
        "Eyebrow",
        ABOUT_LIMITS.EYEBROW_MIN,
        ABOUT_LIMITS.EYEBROW_MAX,
      ),
      required: true,
    },

    title: {
      type: createLocalizedSchema(
        "Title",
        ABOUT_LIMITS.TITLE_MIN,
        ABOUT_LIMITS.TITLE_MAX,
      ),
      required: true,
    },

    description: {
      type: [
        createLocalizedSchema(
          "Description paragraph",
          ABOUT_LIMITS.PARAGRAPH_MIN,
          ABOUT_LIMITS.PARAGRAPH_MAX,
        ),
      ],
      validate: {
        validator: (items: unknown[]) =>
          items.length >= ABOUT_LIMITS.PARAGRAPHS_MIN &&
          items.length <= ABOUT_LIMITS.PARAGRAPHS_MAX,
        message: `Add between ${ABOUT_LIMITS.PARAGRAPHS_MIN} and ${ABOUT_LIMITS.PARAGRAPHS_MAX} description paragraphs.`,
      },
    },

    cta: {
      type: ctaSchema,
      required: true,
    },

    quote: {
      type: createLocalizedSchema(
        "Quote",
        ABOUT_LIMITS.QUOTE_MIN,
        ABOUT_LIMITS.QUOTE_MAX,
      ),
      required: true,
    },

    stats: {
      type: [statSchema],
      validate: {
        validator: (items: unknown[]) =>
          items.length >= ABOUT_LIMITS.STATS_MIN &&
          items.length <= ABOUT_LIMITS.STATS_MAX,
        message: `Add between ${ABOUT_LIMITS.STATS_MIN} and ${ABOUT_LIMITS.STATS_MAX} stats.`,
      },
    },
  },
  {
    timestamps: true,
  },
);

aboutSectionSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, ...safeAbout } = ret;
    return safeAbout;
  },
});

const AboutSection = mongoose.model<IAboutSection, AboutSectionModel>(
  "AboutSection",
  aboutSectionSchema,
);

export default AboutSection;
