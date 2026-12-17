import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, h as Trash2, j as Plus, rt as ImagePlus } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { n as AlertDescription, t as Alert } from "./alert-JbV9qBbI.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DOhZAhtG.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { t as Label } from "./label-SbPlZxIo.mjs";
import { t as Textarea } from "./textarea-C87ixh2x.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaPlanForm-DZP4oU3e.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	slugMax: 80,
	providerMax: 80,
	nameMax: 100,
	taglineMax: 150,
	audienceMax: 80,
	summaryMax: 500,
	highlightTextMax: 80,
	highlightsMin: 1,
	highlightsMax: 6,
	benefitTitleMax: 100,
	benefitsMax: 20,
	ctaLabelMax: 40,
	priceMax: 1e7,
	gstMin: 0,
	gstMax: 100
};
var RESERVED_SLUGS = [
	"become-agent",
	"profile",
	"login",
	"agent-login",
	"apply"
];
var MAX_IMAGE_SIZE = 5242880;
var ALLOWED_IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
var SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var LANGUAGES = [
	{
		code: "hinglish",
		label: "Hinglish"
	},
	{
		code: "hi",
		label: "हिन्दी (Hindi)"
	},
	{
		code: "en",
		label: "English"
	}
];
var LANGUAGE_NAMES = {
	hinglish: "Hinglish",
	hi: "Hindi",
	en: "English"
};
var ICON_OPTIONS = [
	{
		value: "shield",
		label: "Shield (protection)"
	},
	{
		value: "medical",
		label: "Heart (medical)"
	},
	{
		value: "disability",
		label: "Wallet (disability support)"
	},
	{
		value: "family",
		label: "People (family)"
	}
];
var SELECT_CLASS = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
var roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
var calculateTotal = (amount, gstPercent) => roundMoney(amount + roundMoney(amount * gstPercent / 100));
var emptyLocalized = () => ({
	hinglish: "",
	hi: "",
	en: ""
});
var trimLocalized = (value) => ({
	hinglish: value.hinglish.trim(),
	hi: value.hi.trim(),
	en: value.en.trim()
});
var emptyHighlight = () => ({
	icon: "shield",
	text: emptyLocalized()
});
var defaultExploreLabel = () => ({
	hinglish: "Explore More",
	hi: "विस्तार से देखें",
	en: "Explore More"
});
var defaultPurchaseLabel = () => ({
	hinglish: "Buy Plan",
	hi: "सुरक्षा लें",
	en: "Buy Plan"
});
function LocalizedFields({ legend, idPrefix, value, onChange, maxLength, multiline = false, disabled, placeholders }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-3 rounded-lg border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "px-1 text-sm font-medium",
			children: legend
		}), LANGUAGES.map(({ code, label }) => {
			const inputId = `${idPrefix}-${code}`;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: inputId,
					className: "text-xs text-muted-foreground",
					children: label
				}), multiline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: inputId,
					value: value[code],
					onChange: (event) => onChange(code, event.target.value),
					placeholder: placeholders?.[code],
					rows: 3,
					maxLength,
					disabled,
					required: true
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: inputId,
					value: value[code],
					onChange: (event) => onChange(code, event.target.value),
					placeholder: placeholders?.[code],
					maxLength,
					disabled,
					required: true
				})]
			}, code);
		})]
	});
}
function ImagePicker({ id, label, hint, preview, disabled, onChange, onClear, showClear = false, aspectClass }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: id,
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: hint
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `w-full max-w-sm overflow-hidden rounded-lg border bg-muted ${aspectClass}`,
				children: preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: preview,
					alt: `${label} preview`,
					className: "size-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex size-full flex-col items-center justify-center gap-2 text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs",
						children: "No image selected"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id,
					type: "file",
					accept: ALLOWED_IMAGE_TYPES.join(","),
					onChange,
					disabled,
					className: "max-w-sm cursor-pointer"
				}), onClear && showClear && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "ghost",
					size: "sm",
					onClick: onClear,
					disabled,
					children: "Remove"
				})]
			})
		]
	});
}
function SafarSurakshaPlanForm({ mode, initialPlan, onSubmit }) {
	const isEdit = mode === "edit";
	const [providerName, setProviderName] = (0, import_react.useState)(initialPlan?.provider.name ?? "");
	const [slug, setSlug] = (0, import_react.useState)(initialPlan?.slug ?? "");
	const [status, setStatus] = (0, import_react.useState)(initialPlan?.status ?? "active");
	const [featured, setFeatured] = (0, import_react.useState)(initialPlan?.featured ?? false);
	const [priceAmount, setPriceAmount] = (0, import_react.useState)(initialPlan ? String(initialPlan.price.amount) : "");
	const [gstPercent, setGstPercent] = (0, import_react.useState)(String(initialPlan?.price.gstPercent ?? 0));
	const [cost, setCost] = (0, import_react.useState)(initialPlan?.purchaseCostPaise == null ? "" : String(initialPlan.purchaseCostPaise / 100));
	const [days, setDays] = (0, import_react.useState)(String(initialPlan?.validityDays ?? {
		month: 30,
		quarter: 90,
		year: 365
	}[initialPlan?.price.period ?? "year"]));
	const [priceIsPlaceholder, setPriceIsPlaceholder] = (0, import_react.useState)(initialPlan?.price.isPlaceholder ?? false);
	const [name, setName] = (0, import_react.useState)(() => ({ ...initialPlan?.name ?? emptyLocalized() }));
	const [tagline, setTagline] = (0, import_react.useState)(() => ({ ...initialPlan?.tagline ?? emptyLocalized() }));
	const [audience, setAudience] = (0, import_react.useState)(() => ({ ...initialPlan?.audience ?? emptyLocalized() }));
	const [summary, setSummary] = (0, import_react.useState)(() => ({ ...initialPlan?.summary ?? emptyLocalized() }));
	const [highlights, setHighlights] = (0, import_react.useState)(() => initialPlan && initialPlan.highlights.length > 0 ? initialPlan.highlights.map((item) => ({
		icon: item.icon,
		text: { ...item.text }
	})) : [emptyHighlight()]);
	const [benefits, setBenefits] = (0, import_react.useState)(() => initialPlan ? initialPlan.benefits.map((item) => ({ ...item.title })) : []);
	const [exploreLabel, setExploreLabel] = (0, import_react.useState)(() => initialPlan ? { ...initialPlan.ctas.explore.label } : defaultExploreLabel());
	const [purchaseLabel, setPurchaseLabel] = (0, import_react.useState)(() => initialPlan ? { ...initialPlan.ctas.purchase.label } : defaultPurchaseLabel());
	const existingCardUrl = initialPlan?.image.card ?? "";
	const existingHeroUrl = initialPlan?.image.hero ?? "";
	const [cardFile, setCardFile] = (0, import_react.useState)(null);
	const [cardPreview, setCardPreview] = (0, import_react.useState)("");
	const [heroFile, setHeroFile] = (0, import_react.useState)(null);
	const [heroPreview, setHeroPreview] = (0, import_react.useState)("");
	const [removeHero, setRemoveHero] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const priceNumber = Number(priceAmount);
	const gstNumber = Number(gstPercent);
	const hasValidTotal = priceAmount.trim() !== "" && gstPercent.trim() !== "" && Number.isFinite(priceNumber) && Number.isFinite(gstNumber) && priceNumber >= 0 && gstNumber >= LIMITS.gstMin && gstNumber <= LIMITS.gstMax;
	const gstAmountPreview = hasValidTotal ? roundMoney(priceNumber * gstNumber / 100) : 0;
	const totalPreview = hasValidTotal ? calculateTotal(priceNumber, gstNumber) : null;
	(0, import_react.useEffect)(() => {
		if (!cardFile) {
			setCardPreview("");
			return;
		}
		const url = URL.createObjectURL(cardFile);
		setCardPreview(url);
		return () => URL.revokeObjectURL(url);
	}, [cardFile]);
	(0, import_react.useEffect)(() => {
		if (!heroFile) {
			setHeroPreview("");
			return;
		}
		const url = URL.createObjectURL(heroFile);
		setHeroPreview(url);
		return () => URL.revokeObjectURL(url);
	}, [heroFile]);
	const handleHeroFileChange = (file) => {
		setHeroFile(file);
		if (file) setRemoveHero(false);
	};
	const handleHeroClear = () => {
		setHeroFile(null);
		if (existingHeroUrl) setRemoveHero(true);
	};
	const updateLocalized = (setter) => (language, text) => setter((current) => ({
		...current,
		[language]: text
	}));
	const makeImageHandler = (setFile, label) => (event) => {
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
	const updateHighlightIcon = (index, icon) => setHighlights((current) => current.map((item, itemIndex) => itemIndex === index ? {
		...item,
		icon
	} : item));
	const updateHighlightText = (index, language, text) => setHighlights((current) => current.map((item, itemIndex) => itemIndex === index ? {
		...item,
		text: {
			...item.text,
			[language]: text
		}
	} : item));
	const addHighlight = () => setHighlights((current) => current.length >= LIMITS.highlightsMax ? current : [...current, emptyHighlight()]);
	const removeHighlight = (index) => setHighlights((current) => current.length <= LIMITS.highlightsMin ? current : current.filter((_, itemIndex) => itemIndex !== index));
	const updateBenefit = (index, language, text) => setBenefits((current) => current.map((item, itemIndex) => itemIndex === index ? {
		...item,
		[language]: text
	} : item));
	const addBenefit = () => setBenefits((current) => current.length >= LIMITS.benefitsMax ? current : [...current, emptyLocalized()]);
	const removeBenefit = (index) => setBenefits((current) => current.filter((_, itemIndex) => itemIndex !== index));
	const validate = () => {
		const provider = providerName.trim();
		const cleanSlug = slug.trim().toLowerCase();
		const amount = priceAmount.trim();
		if (!provider) return "Provider name is required.";
		if (provider.length > LIMITS.providerMax) return `Provider name must be ${LIMITS.providerMax} characters or less.`;
		for (const [label, field, max] of [
			[
				"Name",
				name,
				LIMITS.nameMax
			],
			[
				"Tagline",
				tagline,
				LIMITS.taglineMax
			],
			[
				"Audience",
				audience,
				LIMITS.audienceMax
			],
			[
				"Summary",
				summary,
				LIMITS.summaryMax
			],
			[
				"Explore button label",
				exploreLabel,
				LIMITS.ctaLabelMax
			],
			[
				"Purchase button label",
				purchaseLabel,
				LIMITS.ctaLabelMax
			]
		]) for (const { code } of LANGUAGES) {
			const text = field[code].trim();
			if (!text) return `${label} (${LANGUAGE_NAMES[code]}) is required.`;
			if (text.length > max) return `${label} (${LANGUAGE_NAMES[code]}) must be ${max} characters or less.`;
		}
		if (cleanSlug) {
			if (cleanSlug.length > LIMITS.slugMax || !SLUG_PATTERN.test(cleanSlug)) return "Slug may only contain lowercase letters, numbers and hyphens (e.g. family-shield).";
			if (RESERVED_SLUGS.includes(cleanSlug)) return "This slug is reserved. Please choose another one.";
		}
		const price = Number(amount);
		if (!amount || !Number.isFinite(price) || price < 0 || price > LIMITS.priceMax) return "Please enter a valid price.";
		const gst = Number(gstPercent.trim());
		if (!gstPercent.trim() || !Number.isFinite(gst) || gst < LIMITS.gstMin || gst > LIMITS.gstMax) return `Please enter GST as a percentage between ${LIMITS.gstMin} and ${LIMITS.gstMax}.`;
		if (highlights.length < LIMITS.highlightsMin) return "Please add at least one highlight.";
		for (const [index, highlight] of highlights.entries()) for (const { code } of LANGUAGES) {
			const text = highlight.text[code].trim();
			if (!text) return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
			if (text.length > LIMITS.highlightTextMax) return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.highlightTextMax} characters or less.`;
		}
		for (const [index, benefit] of benefits.entries()) for (const { code } of LANGUAGES) {
			const text = benefit[code].trim();
			if (!text) return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
			if (text.length > LIMITS.benefitTitleMax) return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.benefitTitleMax} characters or less.`;
		}
		if (!cardFile && !existingCardUrl) return "Please choose a card image.";
		return "";
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		const validationError = validate();
		if (validationError) {
			setError(validationError);
			return;
		}
		setError("");
		if ((!initialPlan || Number(priceAmount) !== initialPlan.price.amount || Number(gstPercent) !== (initialPlan.price.gstPercent ?? 0) || Math.round(Number(cost) * 100) !== initialPlan.purchaseCostPaise || Number(days) !== initialPlan.validityDays) && !window.confirm("Save pricing for " + name.en + "? ₹" + priceAmount + " · Cost ₹" + cost + " · GST " + gstPercent + "% · " + days + " days")) return;
		setIsSaving(true);
		const payload = {
			validityDays: Number(days),
			...cost !== "" ? { purchaseCostPaise: Math.round(Number(cost) * 100) } : {},
			status,
			featured,
			provider: { name: providerName.trim() },
			name: trimLocalized(name),
			tagline: trimLocalized(tagline),
			audience: trimLocalized(audience),
			summary: trimLocalized(summary),
			price: {
				amount: Number(priceAmount.trim()),
				gstPercent: Number(gstPercent.trim()),
				isPlaceholder: priceIsPlaceholder
			},
			highlights: highlights.map((highlight) => ({
				icon: highlight.icon,
				text: trimLocalized(highlight.text)
			})),
			benefits: benefits.map((benefit) => ({ title: trimLocalized(benefit) })),
			ctas: {
				explore: { label: trimLocalized(exploreLabel) },
				purchase: { label: trimLocalized(purchaseLabel) }
			}
		};
		if (slug.trim()) payload.slug = slug.trim().toLowerCase();
		if (isEdit && removeHero && !heroFile) payload.removeHero = true;
		try {
			await onSubmit(payload, cardFile, heroFile);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save plan.");
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Plan details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Provider, visibility and price." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "provider",
								children: "Provider name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "provider",
								value: providerName,
								onChange: (event) => setProviderName(event.target.value),
								placeholder: "e.g. OrzuLife",
								maxLength: LIMITS.providerMax,
								disabled: isSaving,
								required: true
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "status",
								children: "Status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "status",
								value: status,
								onChange: (event) => setStatus(event.target.value),
								disabled: isSaving,
								className: SELECT_CLASS,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "active",
									children: "Active (visible on the website)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "inactive",
									children: "Inactive (hidden)"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "price-amount",
									children: "Price (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "price-amount",
									type: "number",
									min: 0,
									max: LIMITS.priceMax,
									step: "any",
									value: priceAmount,
									onChange: (event) => setPriceAmount(event.target.value),
									placeholder: "e.g. 1500",
									disabled: isSaving,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "days",
									children: "Validity (days)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "days",
									type: "number",
									min: 1,
									max: 36500,
									required: true,
									value: days,
									onChange: (e) => setDays(e.target.value)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "cost",
										children: "Service purchase cost (₹)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "cost",
										type: "number",
										min: 0,
										max: 1e7,
										step: "0.01",
										required: true,
										value: cost,
										onChange: (e) => setCost(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Admin only · Margin before commission and discounts",
											" ",
											cost !== "" && priceAmount !== "" ? "₹" + roundMoney(priceNumber - Number(cost)).toLocaleString("en-IN") : "—"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
									htmlFor: "slug",
									children: [
										"Slug",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-normal text-muted-foreground",
											children: "(optional)"
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "slug",
									value: slug,
									onChange: (event) => setSlug(event.target.value),
									placeholder: "e.g. family-shield",
									maxLength: LIMITS.slugMax,
									disabled: isSaving,
									className: "font-mono"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "gst-percent",
									children: "GST (%)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "gst-percent",
									type: "number",
									min: LIMITS.gstMin,
									max: LIMITS.gstMax,
									step: "any",
									value: gstPercent,
									onChange: (event) => setGstPercent(event.target.value),
									placeholder: "e.g. 18",
									disabled: isSaving,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "price-total",
									children: "Total (₹)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "price-total",
									value: totalPreview === null ? "" : totalPreview.toLocaleString("en-IN"),
									placeholder: "Price + GST",
									readOnly: true,
									tabIndex: -1,
									className: "bg-muted font-semibold"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground sm:pt-7",
								children: totalPreview === null ? "Total = price + GST. It is calculated automatically." : `₹${priceNumber.toLocaleString("en-IN")} + GST ₹${gstAmountPreview.toLocaleString("en-IN")} (${gstNumber}%)`
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "-mt-2 text-xs text-muted-foreground",
						children: [
							"The slug is the page address: /",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono",
								children: "slug"
							}),
							". Lowercase letters, numbers and hyphens only.",
							" ",
							isEdit ? "Changing it changes the plan's page address." : "Leave blank to generate it from the English name."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex cursor-pointer items-start gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: priceIsPlaceholder,
								onChange: (event) => setPriceIsPlaceholder(event.target.checked),
								disabled: isSaving,
								className: "mt-0.5 size-4"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: "Indicative price"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: "Shows a note that the final price is subject to the plan terms."
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex cursor-pointer items-start gap-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: featured,
								onChange: (event) => setFeatured(event.target.checked),
								disabled: isSaving,
								className: "mt-0.5 size-4"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: "Featured plan"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: "Featured plans are listed first and show the audience badge on the card."
							})] })]
						})]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Images" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "JPG, PNG or WebP, up to 5 MB each. They are uploaded to ImageKit." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePicker, {
					id: "card-image",
					label: isEdit ? "Card image" : "Card image (required)",
					hint: isEdit ? "Shown on the plan card on the Wahano Safar Suraksha page. Choose a new file only if you want to replace the current image." : "Shown on the plan card on the Wahano Safar Suraksha page. A wide image works best.",
					preview: cardPreview || existingCardUrl,
					disabled: isSaving,
					onChange: makeImageHandler(setCardFile, "Card image"),
					aspectClass: "aspect-[4/3]"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePicker, {
					id: "hero-image",
					label: "Hero image (optional)",
					hint: isEdit ? "Large image at the top of the plan detail page. Choose a new file to replace it, or remove it to use the card image instead." : "Large image at the top of the plan detail page. If skipped, the card image is used.",
					preview: heroPreview || (removeHero ? "" : existingHeroUrl),
					disabled: isSaving,
					onChange: makeImageHandler(handleHeroFileChange, "Hero image"),
					onClear: handleHeroClear,
					showClear: Boolean(heroFile) || Boolean(existingHeroUrl) && !removeHero,
					aspectClass: "aspect-[4/3]"
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Content (3 languages)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Every field is shown on the website in the language the visitor selects." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Plan name",
						idPrefix: "name",
						value: name,
						onChange: updateLocalized(setName),
						maxLength: LIMITS.nameMax,
						disabled: isSaving,
						placeholders: {
							hinglish: "OrzuLife Family Shield",
							hi: "OrzuLife Family Shield",
							en: "OrzuLife Family Shield"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Tagline",
						idPrefix: "tagline",
						value: tagline,
						onChange: updateLocalized(setTagline),
						maxLength: LIMITS.taglineMax,
						disabled: isSaving,
						placeholders: {
							hinglish: "One Membership. Multiple Layers of Protection.",
							hi: "एक सदस्यता। सुरक्षा की कई परतें।",
							en: "One Membership. Multiple Layers of Protection."
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Audience badge",
						idPrefix: "audience",
						value: audience,
						onChange: updateLocalized(setAudience),
						maxLength: LIMITS.audienceMax,
						disabled: isSaving,
						placeholders: {
							hinglish: "Specially Designed for Drivers",
							hi: "विशेष रूप से ड्राइवरों के लिए",
							en: "Specially Designed for Drivers"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Summary",
						idPrefix: "summary",
						value: summary,
						onChange: updateLocalized(setSummary),
						maxLength: LIMITS.summaryMax,
						multiline: true,
						disabled: isSaving,
						placeholders: {
							hinglish: "Driver-focused protection membership jo ...",
							hi: "ड्राइवर-केंद्रित सुरक्षा सदस्यता, जो ...",
							en: "A driver-focused protection membership designed to ..."
						}
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
				"Highlights",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-normal text-muted-foreground",
					children: [
						"(",
						highlights.length,
						"/",
						LIMITS.highlightsMax,
						")"
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Short points with an icon, shown on the plan card and the detail page." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [highlights.map((highlight, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 rounded-lg border bg-muted/20 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full max-w-xs space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: `highlight-${index}-icon`,
								className: "text-xs",
								children: [
									"Highlight ",
									index + 1,
									" icon"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: `highlight-${index}-icon`,
								value: highlight.icon,
								onChange: (event) => updateHighlightIcon(index, event.target.value),
								disabled: isSaving,
								className: SELECT_CLASS,
								children: ICON_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: option.value,
									children: option.label
								}, option.value))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							onClick: () => removeHighlight(index),
							disabled: isSaving || highlights.length <= LIMITS.highlightsMin,
							"aria-label": `Remove highlight ${index + 1}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: `Highlight ${index + 1} text`,
						idPrefix: `highlight-${index}`,
						value: highlight.text,
						onChange: (language, text) => updateHighlightText(index, language, text),
						maxLength: LIMITS.highlightTextMax,
						disabled: isSaving,
						placeholders: {
							hinglish: "Personal Accident Protection",
							hi: "व्यक्तिगत दुर्घटना सुरक्षा",
							en: "Personal Accident Protection"
						}
					})]
				}, index)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					onClick: addHighlight,
					disabled: isSaving || highlights.length >= LIMITS.highlightsMax,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add highlight"]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
				"Covered benefits",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-normal text-muted-foreground",
					children: [
						"(",
						benefits.length,
						"/",
						LIMITS.benefitsMax,
						")"
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "The full list of benefits shown on the plan detail page (optional)." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [
					benefits.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No benefits added yet."
					}),
					benefits.map((benefit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-lg border bg-muted/20 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
							legend: `Benefit ${index + 1}`,
							idPrefix: `benefit-${index}`,
							value: benefit,
							onChange: (language, text) => updateBenefit(index, language, text),
							maxLength: LIMITS.benefitTitleMax,
							disabled: isSaving,
							placeholders: {
								hinglish: "Accidental Death",
								hi: "दुर्घटनात्मक मृत्यु",
								en: "Accidental Death"
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							onClick: () => removeBenefit(index),
							disabled: isSaving,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove benefit"]
						})]
					}, index)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: addBenefit,
						disabled: isSaving || benefits.length >= LIMITS.benefitsMax,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add benefit"]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Button labels" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Text of the two buttons on the plan card." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
					legend: "“Explore” button",
					idPrefix: "cta-explore",
					value: exploreLabel,
					onChange: updateLocalized(setExploreLabel),
					maxLength: LIMITS.ctaLabelMax,
					disabled: isSaving
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
					legend: "“Purchase” button",
					idPrefix: "cta-purchase",
					value: purchaseLabel,
					onChange: updateLocalized(setPurchaseLabel),
					maxLength: LIMITS.ctaLabelMax,
					disabled: isSaving
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/wahano-safar-suraksha-plans",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? isEdit ? "Saving changes..." : "Uploading & saving..." : isEdit ? "Update plan" : "Save plan"
				})]
			})
		]
	});
}
//#endregion
export { SafarSurakshaPlanForm as t };
