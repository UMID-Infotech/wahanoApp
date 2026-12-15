//
// The shared FAQ form used by BOTH
//   /admin/faqs/new          (mode="create")
//   /admin/faqs/:id/edit     (mode="edit", pre-filled from `initialFaq`)
//
// Every FAQ needs its question and answer in English, Hindi and Hinglish.
import { Link } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { ServiceSelect } from "@/shared/components/ServiceSelect";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import { useEffect, useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { Faq, FaqInput, FaqText } from "@/shared/api/faqService";

// Keep in sync with FAQ_LIMITS in server/modules/faqs/Faq.ts
const LIMITS = {
  idMax: 80,
  questionMin: 5,
  questionMax: 300,
  answerMin: 10,
  answerMax: 2000,
};

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type Language = keyof FaqText;

const LANGUAGES: {
  key: Language;
  label: string;
  questionPlaceholder: string;
  answerPlaceholder: string;
}[] = [
  {
    key: "en",
    label: "English",
    questionPlaceholder: "e.g. How do I register?",
    answerPlaceholder: "Write the answer in English.",
  },
  {
    key: "hi",
    label: "Hindi (हिंदी)",
    questionPlaceholder: "जैसे: रजिस्टर कैसे करें?",
    answerPlaceholder: "उत्तर हिंदी में लिखें।",
  },
  {
    key: "hinglish",
    label: "Hinglish",
    questionPlaceholder: "e.g. Register kaise karein?",
    answerPlaceholder: "Answer Hinglish (Roman Hindi) mein likhein.",
  },
];

const emptyText = (): FaqText => ({
  en: "",
  hi: "",
  hinglish: "",
});

interface FaqFormProps {
  mode: "create" | "edit";
  // Required for mode="edit": the FAQ whose values pre-fill the form
  initialFaq?: Faq;
  // Called with the cleaned-up values. Throw (or reject) to show the error in the form;
  // when it resolves the parent page is responsible for navigating away.
  onSubmit: (payload: FaqInput) => Promise<void>;
}

export function FaqForm({ mode, initialFaq, onSubmit }: FaqFormProps) {
  const [services, setServices] = useState<Service[] | null>(null);
  const [service, setService] = useState(initialFaq?.serviceId ?? "");
  const [active, setActive] = useState(initialFaq?.isActive ?? true);
  const [order, setOrder] = useState(String(initialFaq?.order ?? ""));
  useEffect(() => {
    getServices(true)
      .then(setServices)
      .catch(() => setError("Could not load services. Reload this page."));
  }, []);
  const isEdit = mode === "edit";

  const [question, setQuestion] = useState<FaqText>(
    initialFaq?.question ?? emptyText(),
  );
  const [answer, setAnswer] = useState<FaqText>(
    initialFaq?.answer ?? emptyText(),
  );
  const [faqId, setFaqId] = useState(initialFaq?.id ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const validate = (): string => {
    for (const { key, label } of LANGUAGES) {
      const q = question[key].trim();
      const a = answer[key].trim();

      if (q.length < LIMITS.questionMin || q.length > LIMITS.questionMax) {
        return `Question (${label}) must be between ${LIMITS.questionMin} and ${LIMITS.questionMax} characters.`;
      }

      if (a.length < LIMITS.answerMin || a.length > LIMITS.answerMax) {
        return `Answer (${label}) must be between ${LIMITS.answerMin} and ${LIMITS.answerMax} characters.`;
      }
    }

    const id = faqId.trim();

    if (id && (id.length > LIMITS.idMax || !ID_PATTERN.test(id))) {
      return "ID may only contain lowercase letters, numbers and hyphens (e.g. how-to-register).";
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    if (!services || (service && !services.some((s) => s._id === service))) {
      setError("Select a valid service.");
      return;
    }
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setIsSaving(true);

    const payload: FaqInput = {
      serviceId: service || null,
      isActive: active,
      ...(order ? { order: Number(order) } : {}),
      question: {
        en: question.en.trim(),
        hi: question.hi.trim(),
        hinglish: question.hinglish.trim(),
      },
      answer: {
        en: answer.en.trim(),
        hi: answer.hi.trim(),
        hinglish: answer.hinglish.trim(),
      },
    };

    // ID is optional: when adding, the server generates it from the English question when
    // omitted; when editing, a blank ID keeps the current one.
    if (faqId.trim()) {
      payload.id = faqId.trim();
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save FAQ.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <fieldset
        disabled={isSaving || !services}
        className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2"
      >
        <ServiceSelect
          services={services ?? []}
          value={service}
          onChange={setService}
        />
        <label className="grid gap-2 text-sm font-medium">
          Display order
          <Input
            placeholder="Append to end"
            type="number"
            min="0"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          />
        </label>
        <label className="flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active FAQ
        </label>
        {services?.some((s) => s._id === service && !s.isActive) && (
          <p className="text-sm">Hidden until this service is active.</p>
        )}
      </fieldset>
      {LANGUAGES.map((language) => (
        <fieldset
          key={language.key}
          className="space-y-4 rounded-lg border p-4"
          disabled={isSaving}
        >
          <legend className="px-2 text-sm font-semibold">
            {language.label}
          </legend>

          <div className="space-y-2">
            <Label htmlFor={`question-${language.key}`}>
              Question ({language.label})
            </Label>
            <Input
              id={`question-${language.key}`}
              value={question[language.key]}
              onChange={(e) =>
                setQuestion((current) => ({
                  ...current,
                  [language.key]: e.target.value,
                }))
              }
              placeholder={language.questionPlaceholder}
              maxLength={LIMITS.questionMax}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`answer-${language.key}`}>
              Answer ({language.label})
            </Label>
            <Textarea
              id={`answer-${language.key}`}
              value={answer[language.key]}
              onChange={(e) =>
                setAnswer((current) => ({
                  ...current,
                  [language.key]: e.target.value,
                }))
              }
              placeholder={language.answerPlaceholder}
              rows={4}
              maxLength={LIMITS.answerMax}
              required
            />
          </div>
        </fieldset>
      ))}

      <div className="space-y-2">
        <Label htmlFor="faq-id">
          ID{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="faq-id"
          value={faqId}
          onChange={(e) => setFaqId(e.target.value)}
          placeholder="e.g. how-to-register"
          maxLength={LIMITS.idMax}
          disabled={isSaving}
          className="font-mono"
        />
        <p className="text-xs text-muted-foreground">
          Lowercase letters, numbers and hyphens only.{" "}
          {isEdit
            ? "Leave blank to keep the current ID."
            : "Leave blank to generate it from the English question."}
        </p>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button asChild type="button" variant="outline" disabled={isSaving}>
          <Link to="/admin/faqs">Cancel</Link>
        </Button>

        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : isEdit ? "Update FAQ" : "Save FAQ"}
        </Button>
      </div>
    </form>
  );
}
