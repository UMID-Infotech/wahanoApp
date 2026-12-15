//
// The form of /admin/about. It edits the About section shown on the Safar Suraksha website
// (apps/web/src/features/website/safar-suraksha/sections/AboutSection.tsx).
//
// There is only ONE About section: the first save creates it, every later save edits it.
// Every text needs an English, Hindi and Hinglish version.
import {
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Info,
  Plus,
  Trash2,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import type { About, AboutInput, AboutText } from "@/shared/api/aboutService";

// Keep in sync with ABOUT_LIMITS in server/modules/about/AboutSection.ts
const LIMITS = {
  eyebrowMin: 2,
  eyebrowMax: 100,
  titleMin: 5,
  titleMax: 200,
  paragraphMin: 10,
  paragraphMax: 1000,
  paragraphsMin: 1,
  paragraphsMax: 6,
  ctaLabelMin: 2,
  ctaLabelMax: 80,
  quoteMin: 10,
  quoteMax: 500,
  statValueMin: 1,
  statValueMax: 20,
  statLabelMin: 2,
  statLabelMax: 80,
  statsMin: 1,
  statsMax: 8,
};

// Sections of /wahano-safar-suraksha the button can scroll to. Keep in sync with ABOUT_CTA_TARGETS in
// server/modules/about/AboutSection.ts (and the `id` attributes of the sections).
const CTA_TARGETS: { id: string; label: string }[] = [
  { id: "wahano-safar-suraksha-plans", label: "Wahano Safar Suraksha Plans" },
  { id: "wahano-safar-suraksha-education", label: "Education videos" },
  { id: "wahano-safar-suraksha-home", label: "Top of the page (hero)" },
  { id: "wahano-safar-suraksha-about", label: "About (this section)" },
  { id: "wahano-safar-suraksha-faq", label: "FAQs" },
  { id: "callback-request", label: "Callback request form" },
];

type Language = keyof AboutText;

const LANGUAGES: { key: Language; label: string }[] = [
  { key: "en", label: "English" },
  { key: "hi", label: "Hindi (हिंदी)" },
  { key: "hinglish", label: "Hinglish" },
];

const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  hi: "Hindi",
  hinglish: "Hinglish",
};

const emptyText = (): AboutText => ({ en: "", hi: "", hinglish: "" });

const copyText = (text: AboutText | undefined): AboutText => ({
  en: text?.en ?? "",
  hi: text?.hi ?? "",
  hinglish: text?.hinglish ?? "",
});

const trimText = (text: AboutText): AboutText => ({
  en: text.en.trim(),
  hi: text.hi.trim(),
  hinglish: text.hinglish.trim(),
});

// Rows of the two lists get a client-side key so React keeps the right inputs when a row in
// the middle is removed.
interface ParagraphDraft {
  key: number;
  text: AboutText;
}

interface StatDraft {
  key: number;
  value: string;
  label: AboutText;
}

// Returns an error message, or "" when the text is fine in all three languages
const checkText = (
  label: string,
  text: AboutText,
  min: number,
  max: number,
): string => {
  for (const { key } of LANGUAGES) {
    const length = text[key].trim().length;

    if (length < min || length > max) {
      return `${label} (${LANGUAGE_NAMES[key]}) must be between ${min} and ${max} characters.`;
    }
  }

  return "";
};

interface LocalizedFieldProps {
  id: string;
  legend: string;
  value: AboutText;
  onChange: (language: Language, text: string) => void;
  maxLength: number;
  disabled: boolean;
  multiline?: boolean;
  rows?: number;
}

// One text in English + Hindi + Hinglish
function LocalizedField({
  id,
  legend,
  value,
  onChange,
  maxLength,
  disabled,
  multiline = false,
  rows = 3,
}: LocalizedFieldProps) {
  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="text-sm font-medium">{legend}</legend>

      <div className={multiline ? "space-y-3" : "grid gap-3 sm:grid-cols-3"}>
        {LANGUAGES.map(({ key, label }) => (
          <div key={key} className="space-y-1.5">
            <Label
              htmlFor={`${id}-${key}`}
              className="text-xs text-muted-foreground"
            >
              {label}
            </Label>

            {multiline ? (
              <Textarea
                id={`${id}-${key}`}
                value={value[key]}
                onChange={(event) => onChange(key, event.target.value)}
                rows={rows}
                maxLength={maxLength}
                required
              />
            ) : (
              <Input
                id={`${id}-${key}`}
                value={value[key]}
                onChange={(event) => onChange(key, event.target.value)}
                maxLength={maxLength}
                required
              />
            )}
          </div>
        ))}
      </div>
    </fieldset>
  );
}

interface AboutFormProps {
  // The saved About section, or null when nothing has been saved yet (the form starts blank)
  initialAbout: About | null;
  // Saves the values. Throw (or reject) to show the error in the form.
  onSubmit: (payload: AboutInput) => Promise<About>;
}

export function AboutForm({ initialAbout, onSubmit }: AboutFormProps) {
  const nextKey = useRef(0);
  const createKey = () => {
    nextKey.current += 1;
    return nextKey.current;
  };

  const [eyebrow, setEyebrow] = useState<AboutText>(
    copyText(initialAbout?.eyebrow),
  );
  const [title, setTitle] = useState<AboutText>(copyText(initialAbout?.title));

  const [paragraphs, setParagraphs] = useState<ParagraphDraft[]>(() =>
    initialAbout
      ? initialAbout.description.map((text) => ({
          key: createKey(),
          text: copyText(text),
        }))
      : [{ key: createKey(), text: emptyText() }],
  );

  const [ctaLabel, setCtaLabel] = useState<AboutText>(
    copyText(initialAbout?.cta.label),
  );
  const [ctaTarget, setCtaTarget] = useState(
    initialAbout?.cta.targetSection ?? "wahano-safar-suraksha-plans",
  );

  const [quote, setQuote] = useState<AboutText>(copyText(initialAbout?.quote));

  const [stats, setStats] = useState<StatDraft[]>(() =>
    initialAbout
      ? initialAbout.stats.map((stat) => ({
          key: createKey(),
          value: stat.value,
          label: copyText(stat.label),
        }))
      : // The website shows the stats in a 2 x 2 grid, so start with four
        [0, 1, 2, 3].map(() => ({
          key: createKey(),
          value: "",
          label: emptyText(),
        })),
  );

  const [hasSaved, setHasSaved] = useState(initialAbout !== null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialAbout?.updatedAt ?? null,
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const markEdited = () => setSuccess("");

  const validate = (): string => {
    const problems = [
      checkText("Eyebrow", eyebrow, LIMITS.eyebrowMin, LIMITS.eyebrowMax),
      checkText("Title", title, LIMITS.titleMin, LIMITS.titleMax),
      ...paragraphs.map((paragraph, index) =>
        checkText(
          `Paragraph ${index + 1}`,
          paragraph.text,
          LIMITS.paragraphMin,
          LIMITS.paragraphMax,
        ),
      ),
      checkText(
        "Button label",
        ctaLabel,
        LIMITS.ctaLabelMin,
        LIMITS.ctaLabelMax,
      ),
      checkText("Quote", quote, LIMITS.quoteMin, LIMITS.quoteMax),
      ...stats.flatMap((stat, index) => {
        const valueLength = stat.value.trim().length;

        return [
          valueLength < LIMITS.statValueMin || valueLength > LIMITS.statValueMax
            ? `Stat ${index + 1} value must be between ${LIMITS.statValueMin} and ${LIMITS.statValueMax} characters.`
            : "",
          checkText(
            `Stat ${index + 1} label`,
            stat.label,
            LIMITS.statLabelMin,
            LIMITS.statLabelMax,
          ),
        ];
      }),
    ];

    return problems.find((problem) => problem !== "") ?? "";
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    const validationError = validate();

    if (validationError) {
      setSuccess("");
      setError(validationError);
      scrollToTop();
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    const payload: AboutInput = {
      eyebrow: trimText(eyebrow),
      title: trimText(title),
      description: paragraphs.map((paragraph) => trimText(paragraph.text)),
      cta: { label: trimText(ctaLabel), targetSection: ctaTarget },
      quote: trimText(quote),
      stats: stats.map((stat) => ({
        value: stat.value.trim(),
        label: trimText(stat.label),
      })),
    };

    try {
      const saved = await onSubmit(payload);

      setHasSaved(true);
      setUpdatedAt(saved.updatedAt);
      setSuccess(
        "About section saved. The changes are now live on the website.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save the About section.",
      );
    } finally {
      setIsSaving(false);
      scrollToTop();
    }
  };

  // ---- paragraphs ----
  const updateParagraph = (key: number, language: Language, text: string) => {
    markEdited();
    setParagraphs((current) =>
      current.map((item) =>
        item.key === key
          ? { ...item, text: { ...item.text, [language]: text } }
          : item,
      ),
    );
  };

  const addParagraph = () => {
    markEdited();
    setParagraphs((current) => [
      ...current,
      { key: createKey(), text: emptyText() },
    ]);
  };

  const removeParagraph = (key: number) => {
    markEdited();
    setParagraphs((current) => current.filter((item) => item.key !== key));
  };

  // ---- stats ----
  const updateStatValue = (key: number, value: string) => {
    markEdited();
    setStats((current) =>
      current.map((item) => (item.key === key ? { ...item, value } : item)),
    );
  };

  const updateStatLabel = (key: number, language: Language, text: string) => {
    markEdited();
    setStats((current) =>
      current.map((item) =>
        item.key === key
          ? { ...item, label: { ...item.label, [language]: text } }
          : item,
      ),
    );
  };

  const addStat = () => {
    markEdited();
    setStats((current) => [
      ...current,
      { key: createKey(), value: "", label: emptyText() },
    ]);
  };

  const removeStat = (key: number) => {
    markEdited();
    setStats((current) => current.filter((item) => item.key !== key));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <CheckCircle2 />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {!hasSaved && (
        <Alert>
          <Info />
          <AlertDescription>
            Nothing has been saved here yet, so the website is showing its
            built-in default About content. Fill in the form and save to start
            managing the About section from this page.
          </AlertDescription>
        </Alert>
      )}

      {/* Heading */}
      <Card>
        <CardHeader>
          <CardTitle>Heading</CardTitle>
          <CardDescription>
            The small label above the title, and the main title of the section.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <LocalizedField
            id="about-eyebrow"
            legend="Eyebrow (small label)"
            value={eyebrow}
            onChange={(language, text) => {
              markEdited();
              setEyebrow((current) => ({ ...current, [language]: text }));
            }}
            maxLength={LIMITS.eyebrowMax}
            disabled={isSaving}
          />

          <LocalizedField
            id="about-title"
            legend="Title"
            value={title}
            onChange={(language, text) => {
              markEdited();
              setTitle((current) => ({ ...current, [language]: text }));
            }}
            maxLength={LIMITS.titleMax}
            disabled={isSaving}
            multiline
            rows={2}
          />
        </CardContent>
      </Card>

      {/* Description paragraphs */}
      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
          <CardDescription>
            The paragraphs shown under the title (on larger screens). Add up to{" "}
            {LIMITS.paragraphsMax}.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {paragraphs.map((paragraph, index) => (
            <div
              key={paragraph.key}
              className="space-y-3 rounded-lg border p-4"
            >
              <LocalizedField
                id={`about-paragraph-${paragraph.key}`}
                legend={`Paragraph ${index + 1}`}
                value={paragraph.text}
                onChange={(language, text) =>
                  updateParagraph(paragraph.key, language, text)
                }
                maxLength={LIMITS.paragraphMax}
                disabled={isSaving}
                multiline
                rows={3}
              />

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeParagraph(paragraph.key)}
                  disabled={
                    isSaving || paragraphs.length <= LIMITS.paragraphsMin
                  }
                >
                  <Trash2 />
                  Remove paragraph
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addParagraph}
            disabled={isSaving || paragraphs.length >= LIMITS.paragraphsMax}
          >
            <Plus />
            Add paragraph
          </Button>
        </CardContent>
      </Card>

      {/* Button */}
      <Card>
        <CardHeader>
          <CardTitle>Button</CardTitle>
          <CardDescription>
            The link under the description. Clicking it scrolls the visitor to
            another section of the page.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <LocalizedField
            id="about-cta-label"
            legend="Button label"
            value={ctaLabel}
            onChange={(language, text) => {
              markEdited();
              setCtaLabel((current) => ({ ...current, [language]: text }));
            }}
            maxLength={LIMITS.ctaLabelMax}
            disabled={isSaving}
          />

          <div className="space-y-1.5">
            <Label htmlFor="about-cta-target" className="text-sm font-medium">
              Scrolls to
            </Label>
            <select
              id="about-cta-target"
              value={ctaTarget}
              onChange={(event) => {
                markEdited();
                setCtaTarget(event.target.value);
              }}
              disabled={isSaving}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm sm:max-w-sm"
            >
              {CTA_TARGETS.map((target) => (
                <option key={target.id} value={target.id}>
                  {target.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Quote */}
      <Card>
        <CardHeader>
          <CardTitle>Highlighted quote</CardTitle>
          <CardDescription>
            The sentence shown in the green box on the right.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <LocalizedField
            id="about-quote"
            legend="Quote"
            value={quote}
            onChange={(language, text) => {
              markEdited();
              setQuote((current) => ({ ...current, [language]: text }));
            }}
            maxLength={LIMITS.quoteMax}
            disabled={isSaving}
            multiline
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Stats</CardTitle>
          <CardDescription>
            The coloured boxes on the right: a short value (like “24×7” or
            “100%”) with a label. They are shown two per row, so an even number
            (4 is ideal) looks best. Add up to {LIMITS.statsMax}.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {stats.map((stat, index) => (
            <div key={stat.key} className="space-y-4 rounded-lg border p-4">
              <p className="text-sm font-semibold">Stat {index + 1}</p>

              <div className="space-y-1.5">
                <Label
                  htmlFor={`about-stat-${stat.key}-value`}
                  className="text-xs text-muted-foreground"
                >
                  Value
                </Label>
                <Input
                  id={`about-stat-${stat.key}-value`}
                  value={stat.value}
                  onChange={(event) =>
                    updateStatValue(stat.key, event.target.value)
                  }
                  placeholder="e.g. 24×7"
                  maxLength={LIMITS.statValueMax}
                  disabled={isSaving}
                  className="sm:max-w-xs"
                  required
                />
              </div>

              <LocalizedField
                id={`about-stat-${stat.key}-label`}
                legend="Label"
                value={stat.label}
                onChange={(language, text) =>
                  updateStatLabel(stat.key, language, text)
                }
                maxLength={LIMITS.statLabelMax}
                disabled={isSaving}
              />

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeStat(stat.key)}
                  disabled={isSaving || stats.length <= LIMITS.statsMin}
                >
                  <Trash2 />
                  Remove stat
                </Button>
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addStat}
            disabled={isSaving || stats.length >= LIMITS.statsMax}
          >
            <Plus />
            Add stat
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-muted-foreground">
          {updatedAt && (
            <p>Last saved: {new Date(updatedAt).toLocaleString()}</p>
          )}

          <a
            href="/#wahano-safar-suraksha-about"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
          >
            View on website
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <Button type="submit" disabled={isSaving}>
          {isSaving
            ? "Saving..."
            : hasSaved
              ? "Save changes"
              : "Create About section"}
        </Button>
      </div>
    </form>
  );
}
