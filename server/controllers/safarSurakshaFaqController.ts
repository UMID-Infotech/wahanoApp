//
// FAQs of the Safar Suraksha website (English + Hindi + Hinglish).
//   Public: GET /api/safar-suraksha/faqs          -> getSafarSurakshaFaqs   (website FAQ section)
//   Admin : /api/admin/safar-suraksha/faqs ...    -> list / get / create / update / delete
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import SafarSurakshaFaq, {
  SAFAR_SURAKSHA_FAQ_ID_PATTERN,
  SAFAR_SURAKSHA_FAQ_LIMITS,
  SAFAR_SURAKSHA_FAQ_LANGUAGES,
  type ILocalizedText,
} from "../models/SafarSurakshaFaq.js";

const LANGUAGE_LABELS: Record<
  (typeof SAFAR_SURAKSHA_FAQ_LANGUAGES)[number],
  string
> = {
  en: "English",
  hi: "Hindi",
  hinglish: "Hinglish",
};

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

// Builds a slug that is not used yet: "how-to-claim", "how-to-claim-2", ...
const generateUniqueId = async (question: string): Promise<string> => {
  const base = slugify(question) || "faq";
  let candidate = base;
  let counter = 2;

  while (await SafarSurakshaFaq.exists({ id: candidate })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

type ParseResult<T> =
  | { value: T; error?: undefined }
  | { value?: undefined; error: string };

// Reads { en, hi, hinglish } from the request body and validates the length of each one.
const readLocalizedText = (
  raw: unknown,
  label: "Question" | "Answer",
  min: number,
  max: number,
): ParseResult<ILocalizedText> => {
  const source = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  const result: Partial<ILocalizedText> = {};

  for (const language of SAFAR_SURAKSHA_FAQ_LANGUAGES) {
    const text =
      typeof source[language] === "string" ? source[language].trim() : "";

    if (text.length < min || text.length > max) {
      return {
        error: `${label} (${LANGUAGE_LABELS[language]}) must be between ${min} and ${max} characters.`,
      };
    }

    result[language] = text;
  }

  return { value: result as ILocalizedText };
};

const readFaqBody = (
  body: Record<string, unknown>,
): ParseResult<{
  question: ILocalizedText;
  answer: ILocalizedText;
  providedId: string;
}> => {
  const question = readLocalizedText(
    body["question"],
    "Question",
    SAFAR_SURAKSHA_FAQ_LIMITS.QUESTION_MIN,
    SAFAR_SURAKSHA_FAQ_LIMITS.QUESTION_MAX,
  );

  if (question.error !== undefined) return { error: question.error };

  const answer = readLocalizedText(
    body["answer"],
    "Answer",
    SAFAR_SURAKSHA_FAQ_LIMITS.ANSWER_MIN,
    SAFAR_SURAKSHA_FAQ_LIMITS.ANSWER_MAX,
  );

  if (answer.error !== undefined) return { error: answer.error };

  const providedId =
    typeof body["id"] === "string" ? body["id"].trim().toLowerCase() : "";

  if (
    providedId &&
    (providedId.length > SAFAR_SURAKSHA_FAQ_LIMITS.ID_MAX ||
      !SAFAR_SURAKSHA_FAQ_ID_PATTERN.test(providedId))
  ) {
    return {
      error: "FAQ id may only contain lowercase letters, numbers and hyphens.",
    };
  }

  return {
    value: { question: question.value, answer: answer.value, providedId },
  };
};

// GET /api/safar-suraksha/faqs        (public — website FAQ section)
// GET /api/admin/safar-suraksha/faqs  (admin — admin table)
export const getSafarSurakshaFaqs: RequestHandler = async (_req, res) => {
  try {
    const faqs = await SafarSurakshaFaq.find().sort({ order: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      faqs,
    });
  } catch (error) {
    console.error("Get Safar Suraksha FAQs error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// POST /api/admin/safar-suraksha/faqs
export const createSafarSurakshaFaq: RequestHandler = async (req, res) => {
  try {
    const parsed = readFaqBody((req.body ?? {}) as Record<string, unknown>);

    if (parsed.error !== undefined) {
      res.status(400).json({ success: false, message: parsed.error });
      return;
    }

    const { question, answer, providedId } = parsed.value;

    if (providedId && (await SafarSurakshaFaq.exists({ id: providedId }))) {
      res.status(409).json({
        success: false,
        message: "A FAQ with this id already exists.",
      });
      return;
    }

    const id = providedId || (await generateUniqueId(question.en));

    // Put the new FAQ at the end of the list
    const last = await SafarSurakshaFaq.findOne()
      .sort({ order: -1 })
      .select("order");
    const order = (last?.order ?? -1) + 1;

    const faq = await SafarSurakshaFaq.create({ id, question, answer, order });

    res.status(201).json({
      success: true,
      message: "FAQ created successfully.",
      faq,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "A FAQ with this id already exists.",
      });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: Object.values(error.errors)[0]?.message ?? "Invalid FAQ data.",
      });
      return;
    }

    console.error("Create Safar Suraksha FAQ error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/admin/safar-suraksha/faqs/:id   (:id is the MongoDB _id — pre-fills the edit form)
export const getSafarSurakshaFaqById: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid FAQ id." });
      return;
    }

    const faq = await SafarSurakshaFaq.findById(id);

    if (!faq) {
      res.status(404).json({ success: false, message: "FAQ not found." });
      return;
    }

    res.status(200).json({
      success: true,
      faq,
    });
  } catch (error) {
    console.error("Get Safar Suraksha FAQ error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PUT /api/admin/safar-suraksha/faqs/:id   (:id is the MongoDB _id)
// body: { question: {en,hi,hinglish}, answer: {en,hi,hinglish}, id? } — a blank `id` keeps the current one
export const updateSafarSurakshaFaq: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid FAQ id." });
      return;
    }

    const faq = await SafarSurakshaFaq.findById(id);

    if (!faq) {
      res.status(404).json({ success: false, message: "FAQ not found." });
      return;
    }

    const parsed = readFaqBody((req.body ?? {}) as Record<string, unknown>);

    if (parsed.error !== undefined) {
      res.status(400).json({ success: false, message: parsed.error });
      return;
    }

    const { question, answer, providedId } = parsed.value;
    const newId = providedId || faq.id;

    // A changed id must not be used by another FAQ
    if (
      newId !== faq.id &&
      (await SafarSurakshaFaq.exists({ id: newId, _id: { $ne: faq._id } }))
    ) {
      res.status(409).json({
        success: false,
        message: "A FAQ with this id already exists.",
      });
      return;
    }

    faq.id = newId;
    faq.question = question;
    faq.answer = answer;

    await faq.save();

    res.status(200).json({
      success: true,
      message: "FAQ updated successfully.",
      faq,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "A FAQ with this id already exists.",
      });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: Object.values(error.errors)[0]?.message ?? "Invalid FAQ data.",
      });
      return;
    }

    console.error("Update Safar Suraksha FAQ error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE /api/admin/safar-suraksha/faqs/:id   (:id is the MongoDB _id)
export const deleteSafarSurakshaFaq: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid FAQ id." });
      return;
    }

    const deleted = await SafarSurakshaFaq.findByIdAndDelete(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: "FAQ not found." });
      return;
    }

    res.status(200).json({
      success: true,
      message: "FAQ deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Safar Suraksha FAQ error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
