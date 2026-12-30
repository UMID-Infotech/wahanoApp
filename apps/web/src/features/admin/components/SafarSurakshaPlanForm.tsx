import {
  marginInput,
  marginQuote,
} from "../../../../../../packages/utils/pricing.js";
import { IconPicker, remote } from "./IconPicker";
import { ImageHint } from "@/shared/components/ImageGuidance";
import { validVideo } from "./PlanMedia";
import { PlanMedia } from "./PlanMedia";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import type { MediaFiles } from "@/shared/api/safarSurakshaPlanService";

//
// The safar-suraksha-plan form used by BOTH
//   /admin/safar-suraksha/plans/new          (mode="create")
//   /admin/safar-suraksha/plans/:id/edit     (mode="edit", pre-filled from `initialPlan`)
//
// Text fields are entered in Hinglish, Hindi and English; the browser uploads images directly to ImageKit.
// In edit mode the images are optional: leave them alone to keep the current ones.
import { Link } from "@tanstack/react-router";
import { CircleAlert, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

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
import {
  type SafarSurakshaPlan,
  type LocalizedInput,
  type PlanHighlight,
  type PlanIconName,
  type PlanStatus,
  type UpdateSafarSurakshaPlanInput,
} from "@/shared/api/safarSurakshaPlanService";

// Keep in sync with PLAN_LIMITS in server/modules/safar-suraksha/SafarSurakshaPlan.ts
const LIMITS = {
  slugMax: 80,
  providerMax: 80,
  nameMax: 100,
  taglineMax: 150,
  audienceMax: 80,
  summaryMax: 500,
  highlightTextMax: 80,
  highlightsMin: 1,

  benefitTitleMax: 100,

  ctaLabelMax: 40,
  priceMax: 10_000_000,
  gstMin: 0,
  gstMax: 100,
};

const RESERVED_SLUGS = [
  "become-agent",
  "profile",
  "login",
  "agent-login",
  "apply",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const LANGUAGES: Array<{ code: keyof LocalizedInput; label: string }> = [
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "en", label: "English" },
];

const LANGUAGE_NAMES: Record<keyof LocalizedInput, string> = {
  hinglish: "Hinglish",
  hi: "Hindi",
  en: "English",
};

const legacyIcons: readonly PlanIconName[] = [
  "shield",
  "medical",
  "disability",
  "family",
];

const SELECT_CLASS =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

// Price + GST, rounded to 2 decimals (same rule as the server)
const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const calculateTotal = (amount: number, gstPercent: number): number =>
  roundMoney(amount + roundMoney((amount * gstPercent) / 100));

const emptyLocalized = (): LocalizedInput => ({ hinglish: "", hi: "", en: "" });

const trimLocalized = (value: LocalizedInput): LocalizedInput => ({
  hinglish: value.hinglish.trim(),
  hi: value.hi.trim(),
  en: value.en.trim(),
});

const emptyHighlight = (): PlanHighlight => ({
  icon: "shield",
  text: emptyLocalized(),
});

// Buttons shown on every plan card — pre-filled, admin can edit
const defaultExploreLabel = (): LocalizedInput => ({
  hinglish: "Explore More",
  hi: "विस्तार से देखें",
  en: "Explore More",
});

const defaultPurchaseLabel = (): LocalizedInput => ({
  hinglish: "Buy Plan",
  hi: "सुरक्षा लें",
  en: "Buy Plan",
});

function LocalizedFields({
  legend,
  idPrefix,
  value,
  onChange,
  maxLength,
  multiline = false,
  optional = false,
  disabled,
  placeholders,
}: {
  legend: string;
  idPrefix: string;
  value: LocalizedInput;
  onChange: (language: keyof LocalizedInput, text: string) => void;
  maxLength: number;
  optional?: boolean;
  multiline?: boolean;
  disabled: boolean;
  placeholders?: LocalizedInput;
}) {
  return (
    <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">{legend}</legend>

      {LANGUAGES.map(({ code, label }) => {
        const inputId = `${idPrefix}-${code}`;

        return (
          <div key={code} className="space-y-1.5">
            <Label htmlFor={inputId} className="text-xs text-muted-foreground">
              {label}
            </Label>

            {multiline ? (
              <Textarea
                id={inputId}
                value={value[code]}
                onChange={(event) => onChange(code, event.target.value)}
                placeholder={placeholders?.[code]}
                rows={3}
                maxLength={maxLength}
                disabled={disabled}
                required={!optional}
              />
            ) : (
              <Input
                id={inputId}
                value={value[code]}
                onChange={(event) => onChange(code, event.target.value)}
                placeholder={placeholders?.[code]}
                maxLength={maxLength}
                disabled={disabled}
                required={!optional}
              />
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

function ImagePicker({
  id,
  label,
  hint,
  preview,
  disabled,
  onChange,
  onClear,
  showClear = false,
  aspectClass,
}: {
  id: string;
  label: string;
  hint: string;
  preview: string;
  disabled: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  showClear?: boolean;
  aspectClass: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>

      <div
        className={`w-full max-w-sm overflow-hidden rounded-lg border bg-muted ${aspectClass}`}
      >
        {preview ? (
          <img
            src={preview}
            alt={`${label} preview`}
            className="size-full object-contain"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImagePlus className="size-8" />
            <span className="text-xs">No image selected</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          id={id}
          type="file"
          accept={ALLOWED_IMAGE_TYPES.join(",")}
          onChange={onChange}
          disabled={disabled}
          className="max-w-sm cursor-pointer"
        />

        {onClear && showClear && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={disabled}
          >
            Remove
          </Button>
        )}
      </div>
      <ImageHint kind={id === "hero-image" ? "webBanner" : "webCard"} />
    </div>
  );
}

interface SafarSurakshaPlanFormProps {
  mode: "create" | "edit";
  // Required for mode="edit": the plan whose values pre-fill the form
  initialPlan?: SafarSurakshaPlan;
  // Called with the cleaned-up values. Throw (or reject) to show the error under the form;
  // when it resolves the parent page is responsible for navigating away.
  onSubmit: (
    payload: UpdateSafarSurakshaPlanInput,
    cardFile: File | null,
    heroFile: File | null,
  ) => Promise<void>;
}

export function SafarSurakshaPlanForm({
  mode,
  initialPlan,
  onSubmit,
}: SafarSurakshaPlanFormProps) {
  const isEdit = mode === "edit";

  const [step, move] = useState(1);
  const [reviewSection, setReviewSection] = useState(1);
  const visibleSection = step === 5 ? reviewSection : step;
  const [services, list] = useState<Service[]>([]);
  const [product, setProduct] = useState(
    String(initialPlan?.providerPlanId ?? ""),
  );
  const [selected, choose] = useState(initialPlan?.serviceId ?? "");
  const [mediaFiles, saveMedia] = useState<MediaFiles>({});
  const [videos, editVideos] = useState({
    webVideo: initialPlan?.media?.webVideo ?? "",
    mobileVideo: initialPlan?.media?.mobileVideo ?? "",
  });
  const [longText, updateLong] = useState<LocalizedInput>({
    ...emptyLocalized(),
    ...initialPlan?.longDescription,
  });
  const service = services.find((s) =>
    selected
      ? s._id === selected
      : isEdit && s.code === (initialPlan?.serviceCode ?? "SAFAR_SURAKSHA"),
  );
  useEffect(() => {
    let active = true;
    getServices(true)
      .then((rows) => {
        if (active) list(rows);
      })
      .catch(() => {
        if (active) setError("Unable to load services. Refresh the page.");
      });
    return () => {
      active = false;
    };
  }, []);
  function selectService(id: string) {
    const row = services.find((s) => s._id === id);
    choose(id);
    setProduct("");
    setProviderName(
      row?.code === "SAFAR_SURAKSHA" ? "Powered By LOTS247" : (row?.name ?? ""),
    );
    setMargin(marginInput(row?.pricePaise, row?.costPaise, row?.gstPercent));
    setCost(row?.costPaise == null ? "" : String(row.costPaise / 100));
    setGstPercent(String(row?.gstPercent ?? ""));
    setDays(String(row?.validityDays ?? ""));
  }
  const steps = [
    "Service",
    "Media",
    "Content",
    "Highlights & benefits",
    "Preview",
  ];
  function go(next: number) {
    setError("");
    if (next === 5) setReviewSection(1);
    move(next);
    window.scrollTo({ top: 0 });
  }

  const [providerName, setProviderName] = useState(
    initialPlan?.provider.name ?? "",
  );
  const [slug, setSlug] = useState(initialPlan?.slug ?? "");
  const [status, setStatus] = useState<PlanStatus>(
    initialPlan?.status ?? "active",
  );
  const [showOnHomepageSlider, setSlider] = useState(
    initialPlan?.showOnHomepageSlider ?? false,
  );
  const [featured, setFeatured] = useState(initialPlan?.featured ?? false);

  const oldMargin = initialPlan
    ? marginInput(
        Math.round(initialPlan.price.amount * 100),
        initialPlan.purchaseCostPaise,
        initialPlan.price.gstPercent,
      )
    : "";
  const [margin, setMargin] = useState(oldMargin);
  // GST in percent. New plans require an explicit value; edit mode shows saved data.
  const [gstPercent, setGstPercent] = useState(
    String(initialPlan?.price.gstPercent ?? ""),
  );
  const [cost, setCost] = useState(
    initialPlan?.purchaseCostPaise == null
      ? ""
      : String(initialPlan.purchaseCostPaise / 100),
  );
  const [days, setDays] = useState(String(initialPlan?.validityDays ?? ""));
  const [priceIsPlaceholder, setPriceIsPlaceholder] = useState(
    initialPlan?.price.isPlaceholder ?? false,
  );

  const [name, setName] = useState<LocalizedInput>(() => ({
    ...(initialPlan?.name ?? emptyLocalized()),
  }));
  const [tagline, setTagline] = useState<LocalizedInput>(() => ({
    ...(initialPlan?.tagline ?? emptyLocalized()),
  }));
  const [audience, setAudience] = useState<LocalizedInput>(() => ({
    ...(initialPlan?.audience ?? emptyLocalized()),
  }));
  const [summary, setSummary] = useState<LocalizedInput>(() => ({
    ...(initialPlan?.summary ?? emptyLocalized()),
  }));

  const [highlights, setHighlights] = useState<PlanHighlight[]>(() =>
    initialPlan && initialPlan.highlights.length > 0
      ? initialPlan.highlights.map((item) => ({
          showOnBanner: !!item.showOnBanner,
          icon: item.icon,
          text: { ...item.text },
        }))
      : [emptyHighlight()],
  );
  const [benefits, setBenefits] = useState<
    (LocalizedInput & { icon?: string })[]
  >(() =>
    initialPlan
      ? initialPlan.benefits.map((item) => ({
          ...item.title,
          ...(item.icon !== undefined ? { icon: item.icon } : {}),
        }))
      : [],
  );

  const [exploreLabel, setExploreLabel] = useState<LocalizedInput>(() =>
    initialPlan ? { ...initialPlan.ctas.explore.label } : defaultExploreLabel(),
  );
  const [purchaseLabel, setPurchaseLabel] = useState<LocalizedInput>(() =>
    initialPlan
      ? { ...initialPlan.ctas.purchase.label }
      : defaultPurchaseLabel(),
  );

  // Images already saved on the plan (edit mode) + newly chosen files
  const existingCardUrl = initialPlan?.image.card ?? "";
  const existingHeroUrl = initialPlan?.image.hero ?? "";

  const [cardFile, setCardFile] = useState<File | null>(null);
  const [cardPreview, setCardPreview] = useState("");
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [heroPreview, setHeroPreview] = useState("");
  const [removeHero, setRemoveHero] = useState(false); // edit mode: delete the saved hero image

  const [error, setError] = useState("");
  const [saving, setIsSaving] = useState(false);
  const [iconBusy, setIconBusy] = useState(false);
  const isSaving = saving || iconBusy;

  // Total = price + GST, shown live while the admin types
  const quote =
    margin && cost && gstPercent
      ? marginQuote(
          Math.round(Number(cost) * 100),
          Math.round(Number(margin) * 100),
          Number(gstPercent),
        )
      : undefined;
  const unchanged =
    initialPlan &&
    margin === oldMargin &&
    cost ===
      (initialPlan.purchaseCostPaise == null
        ? ""
        : String(initialPlan.purchaseCostPaise / 100)) &&
    gstPercent === String(initialPlan.price.gstPercent ?? "");
  const priceAmount = unchanged
    ? String(initialPlan.price.amount)
    : quote
      ? String(quote.base / 100)
      : "";
  const priceNumber = Number(priceAmount);
  const gstNumber = Number(gstPercent);
  const hasValidTotal =
    priceAmount.trim() !== "" &&
    gstPercent.trim() !== "" &&
    Number.isFinite(priceNumber) &&
    Number.isFinite(gstNumber) &&
    priceNumber >= 0 &&
    gstNumber >= LIMITS.gstMin &&
    gstNumber <= LIMITS.gstMax;
  const gstAmountPreview = hasValidTotal
    ? roundMoney((priceNumber * gstNumber) / 100)
    : 0;
  const totalPreview = hasValidTotal
    ? calculateTotal(priceNumber, gstNumber)
    : null;

  // Local previews of the chosen images (revoked when replaced / on leave)
  useEffect(() => {
    if (!cardFile) {
      setCardPreview("");
      return;
    }

    const url = URL.createObjectURL(cardFile);
    setCardPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [cardFile]);

  useEffect(() => {
    if (!heroFile) {
      setHeroPreview("");
      return;
    }

    const url = URL.createObjectURL(heroFile);
    setHeroPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [heroFile]);

  const handleHeroFileChange = (file: File | null) => {
    setHeroFile(file);

    // Choosing a new hero image cancels an earlier "remove"
    if (file) setRemoveHero(false);
  };

  const handleHeroClear = () => {
    setHeroFile(null);

    if (existingHeroUrl) setRemoveHero(true);
  };

  const updateLocalized =
    (setter: React.Dispatch<React.SetStateAction<LocalizedInput>>) =>
    (language: keyof LocalizedInput, text: string) =>
      setter((current) => ({ ...current, [language]: text }));

  const makeImageHandler =
    (setFile: (file: File | null) => void, label: string) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] ?? null;

      if (!file) {
        setFile(null);
        return;
      }

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        setError(`${label} must be a JPG, PNG or WebP file.`);
        event.target.value = "";
        setFile(null);
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`${label} must be 5 MB or smaller.`);
        event.target.value = "";
        setFile(null);
        return;
      }

      setError("");
      setFile(file);
    };

  // ---- Highlights (1–6) ----
  const updateHighlightIcon = (index: number, icon: PlanIconName) =>
    setHighlights((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, icon } : item,
      ),
    );

  const updateHighlightText = (
    index: number,
    language: keyof LocalizedInput,
    text: string,
  ) =>
    setHighlights((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, text: { ...item.text, [language]: text } }
          : item,
      ),
    );

  const addHighlight = () =>
    setHighlights((current) => [...current, emptyHighlight()]);

  const removeHighlight = (index: number) =>
    setHighlights((current) =>
      current.length <= LIMITS.highlightsMin
        ? current
        : current.filter((_, itemIndex) => itemIndex !== index),
    );

  // ---- Benefits (0–20) ----
  const updateBenefit = (
    index: number,
    language: keyof LocalizedInput,
    text: string,
  ) =>
    setBenefits((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [language]: text } : item,
      ),
    );

  const addBenefit = () =>
    setBenefits((current) => [...current, emptyLocalized()]);

  const removeBenefit = (index: number) =>
    setBenefits((current) =>
      current.filter((_, itemIndex) => itemIndex !== index),
    );

  const bannerCount = highlights.filter((h) => h.showOnBanner).length;
  const commercialChanged =
    !initialPlan ||
    Number(priceAmount) !== initialPlan.price.amount ||
    Number(gstPercent) !== initialPlan.price.gstPercent ||
    (cost === ""
      ? initialPlan.purchaseCostPaise != null
      : Math.round(Number(cost) * 100) !== initialPlan.purchaseCostPaise) ||
    (days === ""
      ? initialPlan.validityDays != null
      : Number(days) !== initialPlan.validityDays) ||
    priceIsPlaceholder !== initialPlan.price.isPlaceholder;

  const validate = (): string => {
    const provider = providerName.trim();
    const cleanSlug = slug.trim().toLowerCase();
    const amount = priceAmount.trim();

    if (!provider) return "Provider name is required.";
    if (provider.length > LIMITS.providerMax) {
      return `Provider name must be ${LIMITS.providerMax} characters or less.`;
    }

    for (const [label, field, max] of [
      ["Name", name, LIMITS.nameMax],
      ["Tagline", tagline, LIMITS.taglineMax],
      ["Audience", audience, LIMITS.audienceMax],
      ["Summary", summary, LIMITS.summaryMax],
      ["Explore button label", exploreLabel, LIMITS.ctaLabelMax],
      ["Purchase button label", purchaseLabel, LIMITS.ctaLabelMax],
    ] as const) {
      for (const { code } of LANGUAGES) {
        const text = field[code].trim();

        if (!text) return `${label} (${LANGUAGE_NAMES[code]}) is required.`;
        if (text.length > max) {
          return `${label} (${LANGUAGE_NAMES[code]}) must be ${max} characters or less.`;
        }
      }
    }

    if (cleanSlug) {
      if (cleanSlug.length > LIMITS.slugMax || !SLUG_PATTERN.test(cleanSlug)) {
        return "Slug may only contain lowercase letters, numbers and hyphens (e.g. family-shield).";
      }

      if (RESERVED_SLUGS.includes(cleanSlug)) {
        return "This slug is reserved. Please choose another one.";
      }
    }

    const price = Number(amount);

    if (
      !amount ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > LIMITS.priceMax
    ) {
      return "Please enter a valid price.";
    }

    if (
      (commercialChanged || days !== "") &&
      (!days ||
        !Number.isSafeInteger(Number(days)) ||
        Number(days) < 1 ||
        Number(days) > 36500)
    )
      return "Enter validity (1–36500 days). Missing validity is not a saved default.";
    if (
      (commercialChanged || cost !== "") &&
      (!cost.trim() ||
        !Number.isSafeInteger(Math.round(Number(cost) * 100)) ||
        Number(cost) < 0 ||
        Number(cost) > LIMITS.priceMax)
    )
      return "Enter a valid purchase cost.";

    const gst = Number(gstPercent.trim());

    if (
      !gstPercent.trim() ||
      !Number.isFinite(gst) ||
      gst < LIMITS.gstMin ||
      gst > LIMITS.gstMax
    ) {
      return `Please enter GST as a percentage between ${LIMITS.gstMin} and ${LIMITS.gstMax}.`;
    }

    if (highlights.length < LIMITS.highlightsMin)
      return "Please add at least one highlight.";

    for (const [index, highlight] of highlights.entries()) {
      if (
        !legacyIcons.includes(highlight.icon) &&
        !(highlight.icon.startsWith("https://") && remote(highlight.icon))
      )
        return `Highlight ${index + 1}: upload an icon or enter a valid HTTPS icon URL.`;
      for (const { code } of LANGUAGES) {
        const text = highlight.text[code].trim();

        if (!text)
          return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
        if (text.length > LIMITS.highlightTextMax) {
          return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.highlightTextMax} characters or less.`;
        }
      }
    }

    for (const [index, benefit] of benefits.entries()) {
      if (benefit.icon && !remote(benefit.icon))
        return `Benefit ${index + 1}: enter a valid HTTPS icon URL.`;
      for (const { code } of LANGUAGES) {
        const text = benefit[code].trim();

        if (!text)
          return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
        if (text.length > LIMITS.benefitTitleMax) {
          return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.benefitTitleMax} characters or less.`;
        }
      }
    }

    if (!cardFile && !existingCardUrl) return "Please choose a card image.";

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;
    if (!service) {
      setError("Select a service first.");
      return;
    }
    if (
      service.code === "SAFAR_SURAKSHA" &&
      (!/^[1-9]\d*$/.test(product) || !Number.isSafeInteger(Number(product)))
    ) {
      setError("Enter the numeric Lawyered Plan ID in Step 1.");
      return;
    }
    if (step === 2) {
      if (!cardFile && !existingCardUrl) {
        setError("Choose a website featured image.");
        return;
      }
      if (Object.values(videos).some((v) => v && !validVideo(v))) {
        setError("Enter a valid HTTPS YouTube video link.");
        return;
      }
    }
    if (step < 4) {
      go(step + 1);
      return;
    }
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (step === 4) {
      go(5);
      return;
    }
    setError("");
    if (
      commercialChanged &&
      !window.confirm(
        "Save pricing for " +
          name.en +
          "? ₹" +
          totalPreview +
          " · Cost ₹" +
          cost +
          " · GST " +
          gstPercent +
          "% · " +
          days +
          " days · " +
          (priceIsPlaceholder ? "Indicative price" : "Final price"),
      )
    )
      return;
    setIsSaving(true);

    const payload: UpdateSafarSurakshaPlanInput = {
      serviceId: service._id,
      ...(service.code === "SAFAR_SURAKSHA"
        ? { providerPlanId: Number(product) }
        : {}),
      mediaFiles,
      ...videos,
      longDescription: trimLocalized(longText),
      ...(initialPlan?.updatedAt ? { updatedAt: initialPlan.updatedAt } : {}),
      ...(days !== "" ? { validityDays: Number(days) } : {}),
      ...(cost !== ""
        ? { purchaseCostPaise: Math.round(Number(cost) * 100) }
        : {}),
      status,
      showOnHomepageSlider,
      featured,
      provider: { name: providerName.trim() },
      name: trimLocalized(name),
      tagline: trimLocalized(tagline),
      audience: trimLocalized(audience),
      summary: trimLocalized(summary),
      price: {
        amount: Number(priceAmount.trim()),
        gstPercent: Number(gstPercent.trim()),

        isPlaceholder: priceIsPlaceholder,
      },
      highlights: highlights.map((highlight) => ({
        showOnBanner: !!highlight.showOnBanner,
        icon: highlight.icon,
        text: trimLocalized(highlight.text),
      })),
      benefits: benefits.map((benefit) => ({
        title: trimLocalized(benefit),
        ...(benefit.icon ? { icon: benefit.icon } : {}),
      })),
      ctas: {
        explore: { label: trimLocalized(exploreLabel) },
        purchase: { label: trimLocalized(purchaseLabel) },
      },
    };

    // Slug is optional when adding: the server generates it from the English name when omitted.
    // When editing, a blank slug keeps the current one.
    if (slug.trim()) {
      payload.slug = slug.trim().toLowerCase();
    }

    // Edit mode: delete the saved hero image (only when no replacement was chosen)
    if (isEdit && removeHero && !heroFile) {
      payload.removeHero = true;
    }

    try {
      await onSubmit(payload, cardFile, heroFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save plan.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert
          variant="destructive"
          className="fixed inset-x-4 top-4 z-[100] mx-auto max-h-[40vh] w-auto max-w-lg overflow-auto bg-background pr-16 shadow-lg"
        >
          <button
            type="button"
            className="absolute right-3 top-3 text-sm font-medium"
            onClick={() => setError("")}
          >
            Close
          </button>
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <ol className="flex flex-wrap gap-2" aria-label="Plan steps">
        {steps.map((label, i) => (
          <li
            key={label}
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              (step === i + 1
                ? "bg-primary text-primary-foreground"
                : "bg-muted")
            }
            aria-current={step === i + 1 ? "step" : undefined}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>
      {step === 5 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Preview section"
        >
          {steps.slice(0, 4).map((label, index) => (
            <Button
              key={label}
              type="button"
              size="sm"
              variant={reviewSection === index + 1 ? "default" : "outline"}
              aria-pressed={reviewSection === index + 1}
              onClick={() => setReviewSection(index + 1)}
            >
              {label}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isSaving}
            onClick={() => go(reviewSection)}
          >
            Edit section
          </Button>
        </div>
      )}
      {step === 5 && (
        <p role="status">
          Select a section to review or edit before submitting.
          {((!heroFile && (removeHero || !existingHeroUrl)) ||
            (
              [
                "mobileBanner",
                "mobileCard",
                "webThumbnail",
                "mobileThumbnail",
              ] as const
            ).some(
              (key) => !mediaFiles[key] && !initialPlan?.media?.[key],
            )) && (
            <span className="block">
              Some optional images are missing. Review Media before publishing.
            </span>
          )}
          {[name, tagline, summary, longText].some((field) =>
            Object.values(field).some((value) => !value?.trim()),
          ) && (
            <span className="block">
              Review missing translations in Content.
            </span>
          )}
        </p>
      )}
      <fieldset
        className="grid gap-4"
        hidden={visibleSection !== 1}
        disabled={step !== 1 || isSaving}
        style={{ display: visibleSection !== 1 ? "none" : undefined }}
      >
        <label className="grid gap-2 text-sm font-medium">
          Service *
          <select
            className="rounded-md border bg-background p-2"
            required
            disabled={isEdit}
            value={service?._id ?? ""}
            onChange={(e) => selectService(e.target.value)}
          >
            <option value="">Select an existing service</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {service && (
          <p className="break-words text-sm">
            {service.serviceType === "third_party"
              ? "Third Party Service"
              : service.serviceType === "wahano"
                ? "WAHANO Service"
                : "Service type not set"}{" "}
            · {service.code}{" "}
            {service.integration === "lawyered"
              ? " · Lawyered"
              : service.integration === "subscription"
                ? " · Review subscriptions use Manage Services"
                : service.integration === "manual_badge"
                  ? " · Manual verification"
                  : " · No automatic activation"}{" "}
            {service.externalServiceId &&
              " · Service ID " + service.externalServiceId}
          </p>
        )}
        <Card>
          <CardHeader>
            <CardTitle>Plan details</CardTitle>
            {service?.code === "SAFAR_SURAKSHA" && (
              <div className="space-y-2 pt-3">
                <Label htmlFor="providerPlanId">Lawyered Plan ID</Label>
                <Input
                  id="providerPlanId"
                  inputMode="numeric"
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Use the product ID assigned by Lawyered. Changes apply to new
                  orders only.
                </p>
              </div>
            )}
            <CardDescription>Provider, visibility and price.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="provider">Provider name</Label>
                <Input
                  id="provider"
                  value={providerName}
                  onChange={(event) => setProviderName(event.target.value)}
                  placeholder="e.g. OrzuLife"
                  maxLength={LIMITS.providerMax}
                  disabled={isSaving}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as PlanStatus)
                  }
                  disabled={isSaving}
                  className={SELECT_CLASS}
                >
                  <option value="active">
                    Active (visible on the website)
                  </option>
                  <option value="inactive">Inactive (hidden)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price-amount">Wahano margin (₹)</Label>
                <Input
                  id="price-amount"
                  type="number"
                  min={0}
                  max={LIMITS.priceMax}
                  step="any"
                  value={margin}
                  onChange={(event) => setMargin(event.target.value)}
                  placeholder="e.g. 1500"
                  disabled={isSaving}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="days">Validity (days)</Label>
                <Input
                  id="days"
                  type="number"
                  min={1}
                  max={36500}
                  required={commercialChanged}
                  placeholder="Not configured"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost">Cost to Wahano (₹, GST included)</Label>
                <Input
                  id="cost"
                  type="number"
                  min={0}
                  max={10000000}
                  step="0.01"
                  required={
                    !initialPlan || initialPlan.purchaseCostPaise != null
                  }
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Admin only · Margin before commission and discounts{" "}
                  {cost !== "" && priceAmount !== ""
                    ? "₹" + Number(margin).toLocaleString("en-IN")
                    : "—"}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">
                  Slug{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  placeholder="e.g. family-shield"
                  maxLength={LIMITS.slugMax}
                  disabled={isSaving}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="gst-percent">GST (%)</Label>
                <Input
                  id="gst-percent"
                  type="number"
                  min={LIMITS.gstMin}
                  max={LIMITS.gstMax}
                  step="any"
                  value={gstPercent}
                  onChange={(event) => setGstPercent(event.target.value)}
                  placeholder="e.g. 18"
                  disabled={isSaving}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price-total">Total (₹)</Label>
                <Input
                  id="price-total"
                  value={
                    totalPreview === null
                      ? ""
                      : totalPreview.toLocaleString("en-IN")
                  }
                  placeholder="Final selling price"
                  readOnly
                  tabIndex={-1}
                  className="bg-muted font-semibold"
                />
              </div>

              <p className="text-xs text-muted-foreground sm:pt-7">
                {totalPreview === null
                  ? "Enter cost, margin and GST to calculate the selling price."
                  : `Estimated GST on margin ₹${(quote?.estimatedTax ?? 0) / 100} · Invoice ₹${priceNumber.toLocaleString("en-IN")} + GST ₹${gstAmountPreview.toLocaleString("en-IN")} (${gstNumber}%)`}
              </p>
            </div>

            <p className="-mt-2 text-xs text-muted-foreground">
              The slug is the page address: /
              <span className="font-mono">slug</span>. Lowercase letters,
              numbers and hyphens only.{" "}
              {isEdit
                ? "Changing it changes the plan's page address."
                : "Leave blank to generate it from the English name."}
            </p>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={priceIsPlaceholder}
                  onChange={(event) =>
                    setPriceIsPlaceholder(event.target.checked)
                  }
                  disabled={isSaving}
                  className="mt-0.5 size-4"
                />
                <span>
                  <span className="font-medium">Indicative price</span>
                  <span className="block text-xs text-muted-foreground">
                    Shows a note that the final price is subject to the plan
                    terms.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(event) => setFeatured(event.target.checked)}
                  disabled={isSaving}
                  className="mt-0.5 size-4"
                />
                <span>
                  <span className="font-medium">Featured plan</span>
                  <span className="block text-xs text-muted-foreground">
                    Featured plans are listed first and show the audience badge
                    on the card.
                  </span>
                </span>
              </label>
            </div>
          </CardContent>
        </Card>
      </fieldset>
      <fieldset hidden={visibleSection !== 2} disabled={step !== 2 || isSaving}>
        <Card>
          <CardHeader>
            <CardTitle>Images</CardTitle>
            <CardDescription>
              JPG, PNG or WebP, up to 5 MB each. They are uploaded to ImageKit.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            <ImagePicker
              id="card-image"
              label={
                isEdit
                  ? "Website featured image"
                  : "Website featured image (required)"
              }
              hint="Shown on the plan card."
              preview={cardPreview || existingCardUrl}
              disabled={isSaving}
              onChange={makeImageHandler(setCardFile, "Card image")}
              aspectClass="aspect-[2/1]"
            />

            <ImagePicker
              id="hero-image"
              label="Website banner image"
              hint="Used as the hero image on the detail page."
              preview={heroPreview || (removeHero ? "" : existingHeroUrl)}
              disabled={isSaving}
              onChange={makeImageHandler(handleHeroFileChange, "Hero image")}
              onClear={handleHeroClear}
              showClear={
                Boolean(heroFile) || (Boolean(existingHeroUrl) && !removeHero)
              }
              aspectClass="aspect-[8/3]"
            />
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                disabled={isSaving}
                checked={showOnHomepageSlider}
                onChange={(e) => setSlider(e.target.checked)}
              />
              Show on Homepage Slider
            </label>
            {showOnHomepageSlider && (
              <p className="text-sm">
                Requires a website banner, an active plan and a live,
                web-visible service.
              </p>
            )}
            <PlanMedia
              files={mediaFiles}
              save={saveMedia}
              initial={initialPlan}
              videos={videos}
              edit={editVideos}
            />
          </CardContent>
        </Card>
      </fieldset>
      <fieldset hidden={visibleSection !== 3} disabled={step !== 3 || isSaving}>
        <p className="mb-4 break-all text-sm">
          {service?.code === "SAFAR_SURAKSHA" && (
            <strong>Lawyered Plan ID {product} · </strong>
          )}
          {service?.name} · /{service?.slug} · WAHANO ID {service?._id}{" "}
          {service?.externalServiceId &&
            " · Service ID " + service.externalServiceId}
        </p>
        <Card>
          <CardHeader>
            <CardTitle>Content (3 languages)</CardTitle>
            <CardDescription>
              Every field is shown on the website in the language the visitor
              selects.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <LocalizedFields
              legend="Title / plan name"
              idPrefix="name"
              value={name}
              onChange={updateLocalized(setName)}
              maxLength={LIMITS.nameMax}
              disabled={isSaving}
              placeholders={{
                hinglish: "OrzuLife Family Shield",
                hi: "OrzuLife Family Shield",
                en: "OrzuLife Family Shield",
              }}
            />

            <LocalizedFields
              legend="Tagline"
              idPrefix="tagline"
              value={tagline}
              onChange={updateLocalized(setTagline)}
              maxLength={LIMITS.taglineMax}
              disabled={isSaving}
              placeholders={{
                hinglish: "One Membership. Multiple Layers of Protection.",
                hi: "एक सदस्यता। सुरक्षा की कई परतें।",
                en: "One Membership. Multiple Layers of Protection.",
              }}
            />

            <LocalizedFields
              legend="Audience badge"
              idPrefix="audience"
              value={audience}
              onChange={updateLocalized(setAudience)}
              maxLength={LIMITS.audienceMax}
              disabled={isSaving}
              placeholders={{
                hinglish: "Specially Designed for Drivers",
                hi: "विशेष रूप से ड्राइवरों के लिए",
                en: "Specially Designed for Drivers",
              }}
            />

            <LocalizedFields
              legend="Short description"
              idPrefix="summary"
              value={summary}
              onChange={updateLocalized(setSummary)}
              maxLength={LIMITS.summaryMax}
              multiline
              disabled={isSaving}
              placeholders={{
                hinglish: "Driver-focused protection membership jo ...",
                hi: "ड्राइवर-केंद्रित सुरक्षा सदस्यता, जो ...",
                en: "A driver-focused protection membership designed to ...",
              }}
            />
            <LocalizedFields
              legend="Long description"
              idPrefix="long-description"
              value={longText}
              onChange={updateLocalized(updateLong)}
              maxLength={10000}
              multiline
              disabled={isSaving}
              optional
            />
          </CardContent>
        </Card>
      </fieldset>
      <fieldset
        className="space-y-5"
        hidden={visibleSection !== 4}
        disabled={step !== 4 || isSaving}
      >
        <Card>
          <CardHeader>
            <CardTitle>
              Highlights{" "}
              <span className="font-normal text-muted-foreground">
                ({highlights.length} · {bannerCount}/4 on banner)
              </span>
            </CardTitle>
            <CardDescription>
              Short points with an icon, shown on the plan card and the detail
              page.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {highlights.map((highlight, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border bg-muted/20 p-4"
              >
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!highlight.showOnBanner}
                    disabled={!highlight.showOnBanner && bannerCount >= 4}
                    onChange={(e) =>
                      setHighlights(
                        highlights.map((h, i) =>
                          i === index
                            ? { ...h, showOnBanner: e.target.checked }
                            : h,
                        ),
                      )
                    }
                  />
                  Show on Banner
                </label>
                <div className="space-y-3">
                  <IconPicker
                    label={`Highlight ${index + 1} icon`}
                    endpoint="/api/admin/plan-icons"
                    value={
                      legacyIcons.includes(highlight.icon) ? "" : highlight.icon
                    }
                    onChange={(url) =>
                      updateHighlightIcon(
                        index,
                        (url || "shield") as PlanIconName,
                      )
                    }
                    busy={iconBusy}
                    setBusy={setIconBusy}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeHighlight(index)}
                    disabled={
                      isSaving || highlights.length <= LIMITS.highlightsMin
                    }
                    aria-label={`Remove highlight ${index + 1}`}
                  >
                    <Trash2 />
                    Remove
                  </Button>
                </div>

                <LocalizedFields
                  legend={`Highlight ${index + 1} text`}
                  idPrefix={`highlight-${index}`}
                  value={highlight.text}
                  onChange={(language, text) =>
                    updateHighlightText(index, language, text)
                  }
                  maxLength={LIMITS.highlightTextMax}
                  disabled={isSaving}
                  placeholders={{
                    hinglish: "Personal Accident Protection",
                    hi: "व्यक्तिगत दुर्घटना सुरक्षा",
                    en: "Personal Accident Protection",
                  }}
                />
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addHighlight}
              disabled={isSaving}
            >
              <Plus />
              Add highlight
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Covered benefits{" "}
              <span className="font-normal text-muted-foreground">
                ({benefits.length})
              </span>
            </CardTitle>
            <CardDescription>
              The full list of benefits shown on the plan detail page
              (optional).
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {benefits.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No benefits added yet.
              </p>
            )}

            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border bg-muted/20 p-4"
              >
                <IconPicker
                  label={`Benefit ${index + 1} icon`}
                  endpoint="/api/admin/plan-icons"
                  value={benefit.icon ?? ""}
                  onChange={(icon) =>
                    setBenefits((rows) =>
                      rows.map((row, i) =>
                        i === index ? { ...row, icon } : row,
                      ),
                    )
                  }
                  busy={iconBusy}
                  setBusy={setIconBusy}
                />
                <LocalizedFields
                  legend={`Benefit ${index + 1}`}
                  idPrefix={`benefit-${index}`}
                  value={benefit}
                  onChange={(language, text) =>
                    updateBenefit(index, language, text)
                  }
                  maxLength={LIMITS.benefitTitleMax}
                  disabled={isSaving}
                  placeholders={{
                    hinglish: "Accidental Death",
                    hi: "दुर्घटनात्मक मृत्यु",
                    en: "Accidental Death",
                  }}
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeBenefit(index)}
                  aria-label={`Remove benefit ${index + 1}`}
                  disabled={isSaving}
                >
                  <Trash2 />
                  Remove benefit
                </Button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addBenefit}
              disabled={isSaving}
            >
              <Plus />
              Add benefit
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Button labels</CardTitle>
            <CardDescription>
              Text of the two buttons on the plan card.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <LocalizedFields
              legend="“Explore” button"
              idPrefix="cta-explore"
              value={exploreLabel}
              onChange={updateLocalized(setExploreLabel)}
              maxLength={LIMITS.ctaLabelMax}
              disabled={isSaving}
            />

            <LocalizedFields
              legend="“Purchase” button"
              idPrefix="cta-purchase"
              value={purchaseLabel}
              onChange={updateLocalized(setPurchaseLabel)}
              maxLength={LIMITS.ctaLabelMax}
              disabled={isSaving}
            />
          </CardContent>
        </Card>
      </fieldset>
      <div className="flex justify-end gap-3">
        <Button asChild type="button" variant="outline" disabled={isSaving}>
          <Link to="/admin/wahano-safar-suraksha-plans">Cancel</Link>
        </Button>

        {step > 1 && (
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => go(step - 1)}
          >
            Previous
          </Button>
        )}
        <Button type="submit" disabled={isSaving}>
          {iconBusy
            ? "Processing icon…"
            : saving
              ? "Saving…"
              : step === 5
                ? "Submit"
                : "Next"}
        </Button>
      </div>
    </form>
  );
}
