import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as CircleAlert, h as Trash2, j as Plus, nt as ImagePlus } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { n as getServices } from "./serviceMaster-3Gy1UAPu.mjs";
import { n as ImageHint } from "./ImageGuidance-NZeNWBzY.mjs";
import { n as remote, t as IconPicker } from "./IconPicker-mxJNH7de.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaPlanForm-Bme8G7pP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Asset({ title, file, saved, change, kind }) {
	const [url, preview] = (0, import_react.useState)("");
	const [size, measure] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		measure("");
		if (!file) {
			preview(saved ?? "");
			return;
		}
		const src = URL.createObjectURL(file);
		preview(src);
		return () => URL.revokeObjectURL(src);
	}, [file, saved]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 rounded-lg border p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "grid gap-2 text-sm font-medium",
			children: [
				title,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "file",
					accept: "image/jpeg,image/png,image/webp",
					onChange: (e) => {
						const el = e.currentTarget;
						const next = el.files?.[0];
						el.setCustomValidity("");
						if (!next) return;
						if (![
							"image/jpeg",
							"image/png",
							"image/webp"
						].includes(next.type) || next.size > 5242880) {
							el.setCustomValidity("Use a JPG, PNG or WebP up to 5 MB.");
							el.reportValidity();
							return;
						}
						change(next);
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind }),
				" "
			]
		}), url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "max-h-48 rounded-md object-contain",
			src: url,
			alt: title,
			onLoad: (e) => measure(e.currentTarget.naturalWidth + " × " + e.currentTarget.naturalHeight + " px"),
			onError: () => measure("Preview unavailable")
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs",
			children: size
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "No image selected"
		})]
	});
}
function PlanMedia({ files, save, initial, videos, edit }) {
	function asset(key, title) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Asset, {
			title,
			file: files[key],
			saved: initial?.media?.[key],
			change: (file) => save({
				...files,
				[key]: file
			}),
			kind: key === "mobileBanner" || key === "mobileCard" ? key : "thumbnail"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: ["web", "mobile"].map((channel) => {
		const mobile = channel === "mobile";
		const key = mobile ? "mobileVideo" : "webVideo";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-3 border-t pt-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold",
					children: [
						mobile ? "Mobile app" : "Website",
						" ·",
						" ",
						mobile ? "Images and tutorial" : "Tutorial"
					]
				}),
				mobile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: [asset("mobileBanner", "Mobile banner"), asset("mobileCard", "Mobile featured image")]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-2 text-sm font-medium",
					children: ["YouTube video link", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "url",
						value: videos[key],
						placeholder: "https://www.youtube.com/watch?v=…",
						onChange: (e) => edit({
							...videos,
							[key]: e.target.value
						})
					})]
				}),
				asset(mobile ? "mobileThumbnail" : "webThumbnail", "Video thumbnail")
			]
		}, key);
	}) });
}
function validVideo(value) {
	try {
		const u = new URL(value);
		if (u.protocol !== "https:" || u.username || u.password || u.port || value.length > 2048) return false;
		const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : [
			"www.youtube.com",
			"youtube.com",
			"m.youtube.com"
		].includes(u.hostname) ? u.pathname === "/watch" ? u.searchParams.get("v") : u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)\/?$/)?.[1] : "";
		return !!id && /^[\w-]{11}$/.test(id);
	} catch {
		return false;
	}
}
var LIMITS = {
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
var legacyIcons = [
	"shield",
	"medical",
	"disability",
	"family"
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
function LocalizedFields({ legend, idPrefix, value, onChange, maxLength, multiline = false, optional = false, disabled, placeholders }) {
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
					required: !optional
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: inputId,
					value: value[code],
					onChange: (event) => onChange(code, event.target.value),
					placeholder: placeholders?.[code],
					maxLength,
					disabled,
					required: !optional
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
					className: "size-full object-contain"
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
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: id === "hero-image" ? "webBanner" : "webCard" })
		]
	});
}
function SafarSurakshaPlanForm({ mode, initialPlan, onSubmit }) {
	const isEdit = mode === "edit";
	const [step, move] = (0, import_react.useState)(1);
	const [reviewSection, setReviewSection] = (0, import_react.useState)(1);
	const visibleSection = step === 5 ? reviewSection : step;
	const [services, list] = (0, import_react.useState)([]);
	const [product, setProduct] = (0, import_react.useState)(String(initialPlan?.providerPlanId ?? ""));
	const [selected, choose] = (0, import_react.useState)(initialPlan?.serviceId ?? "");
	const [mediaFiles, saveMedia] = (0, import_react.useState)({});
	const [videos, editVideos] = (0, import_react.useState)({
		webVideo: initialPlan?.media?.webVideo ?? "",
		mobileVideo: initialPlan?.media?.mobileVideo ?? ""
	});
	const [longText, updateLong] = (0, import_react.useState)({
		...emptyLocalized(),
		...initialPlan?.longDescription
	});
	const service = services.find((s) => selected ? s._id === selected : isEdit && s.code === (initialPlan?.serviceCode ?? "SAFAR_SURAKSHA"));
	(0, import_react.useEffect)(() => {
		let active = true;
		getServices(true).then((rows) => {
			if (active) list(rows);
		}).catch(() => {
			if (active) setError("Unable to load services. Refresh the page.");
		});
		return () => {
			active = false;
		};
	}, []);
	function selectService(id) {
		const row = services.find((s) => s._id === id);
		choose(id);
		setProduct("");
		setProviderName(row?.code === "SAFAR_SURAKSHA" ? "Powered By LOTS247" : row?.name ?? "");
		setPriceAmount(row?.pricePaise == null ? "" : String(row.pricePaise / 100));
		setCost(row?.costPaise == null ? "" : String(row.costPaise / 100));
		setGstPercent(String(row?.gstPercent ?? 0));
		setDays(String(row?.validityDays ?? 365));
	}
	const steps = [
		"Service",
		"Media",
		"Content",
		"Highlights & benefits",
		"Preview"
	];
	function go(next) {
		setError("");
		if (next === 5) setReviewSection(1);
		move(next);
		window.scrollTo({ top: 0 });
	}
	const [providerName, setProviderName] = (0, import_react.useState)(initialPlan?.provider.name ?? "");
	const [slug, setSlug] = (0, import_react.useState)(initialPlan?.slug ?? "");
	const [status, setStatus] = (0, import_react.useState)(initialPlan?.status ?? "active");
	const [showOnHomepageSlider, setSlider] = (0, import_react.useState)(initialPlan?.showOnHomepageSlider ?? false);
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
		showOnBanner: !!item.showOnBanner,
		icon: item.icon,
		text: { ...item.text }
	})) : [emptyHighlight()]);
	const [benefits, setBenefits] = (0, import_react.useState)(() => initialPlan ? initialPlan.benefits.map((item) => ({
		...item.title,
		...item.icon !== void 0 ? { icon: item.icon } : {}
	})) : []);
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
	const [saving, setIsSaving] = (0, import_react.useState)(false);
	const [iconBusy, setIconBusy] = (0, import_react.useState)(false);
	const isSaving = saving || iconBusy;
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
	const addHighlight = () => setHighlights((current) => [...current, emptyHighlight()]);
	const removeHighlight = (index) => setHighlights((current) => current.length <= LIMITS.highlightsMin ? current : current.filter((_, itemIndex) => itemIndex !== index));
	const updateBenefit = (index, language, text) => setBenefits((current) => current.map((item, itemIndex) => itemIndex === index ? {
		...item,
		[language]: text
	} : item));
	const addBenefit = () => setBenefits((current) => [...current, emptyLocalized()]);
	const removeBenefit = (index) => setBenefits((current) => current.filter((_, itemIndex) => itemIndex !== index));
	const bannerCount = highlights.filter((h) => h.showOnBanner).length;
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
		for (const [index, highlight] of highlights.entries()) {
			if (!legacyIcons.includes(highlight.icon) && !(highlight.icon.startsWith("https://") && remote(highlight.icon))) return `Highlight ${index + 1}: upload an icon or enter a valid HTTPS icon URL.`;
			for (const { code } of LANGUAGES) {
				const text = highlight.text[code].trim();
				if (!text) return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
				if (text.length > LIMITS.highlightTextMax) return `Highlight ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.highlightTextMax} characters or less.`;
			}
		}
		for (const [index, benefit] of benefits.entries()) {
			if (benefit.icon && !remote(benefit.icon)) return `Benefit ${index + 1}: enter a valid HTTPS icon URL.`;
			for (const { code } of LANGUAGES) {
				const text = benefit[code].trim();
				if (!text) return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) is required.`;
				if (text.length > LIMITS.benefitTitleMax) return `Benefit ${index + 1} (${LANGUAGE_NAMES[code]}) must be ${LIMITS.benefitTitleMax} characters or less.`;
			}
		}
		if (!cardFile && !existingCardUrl) return "Please choose a card image.";
		return "";
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		if (!service) {
			setError("Select a service first.");
			return;
		}
		if (service.code === "SAFAR_SURAKSHA" && (!/^[1-9]\d*$/.test(product) || !Number.isSafeInteger(Number(product)))) {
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
		if ((!initialPlan || Number(priceAmount) !== initialPlan.price.amount || Number(gstPercent) !== (initialPlan.price.gstPercent ?? 0) || Math.round(Number(cost) * 100) !== initialPlan.purchaseCostPaise || Number(days) !== (initialPlan.validityDays ?? {
			month: 30,
			quarter: 90,
			year: 365
		}[initialPlan.price.period ?? "year"])) && !window.confirm("Save pricing for " + name.en + "? ₹" + priceAmount + " · Cost ₹" + cost + " · GST " + gstPercent + "% · " + days + " days")) return;
		setIsSaving(true);
		const payload = {
			serviceId: service._id,
			...service.code === "SAFAR_SURAKSHA" ? { providerPlanId: Number(product) } : {},
			mediaFiles,
			...videos,
			longDescription: trimLocalized(longText),
			...initialPlan?.updatedAt ? { updatedAt: initialPlan.updatedAt } : {},
			...!initialPlan || initialPlan.validityDays != null || Number(days) !== {
				month: 30,
				quarter: 90,
				year: 365
			}[initialPlan.price.period ?? "year"] ? { validityDays: Number(days) } : {},
			...cost !== "" ? { purchaseCostPaise: Math.round(Number(cost) * 100) } : {},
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
				isPlaceholder: priceIsPlaceholder
			},
			highlights: highlights.map((highlight) => ({
				showOnBanner: !!highlight.showOnBanner,
				icon: highlight.icon,
				text: trimLocalized(highlight.text)
			})),
			benefits: benefits.map((benefit) => ({
				title: trimLocalized(benefit),
				...benefit.icon ? { icon: benefit.icon } : {}
			})),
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
				className: "fixed inset-x-4 top-4 z-[100] mx-auto max-h-[40vh] w-auto max-w-lg overflow-auto bg-background pr-16 shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "absolute right-3 top-3 text-sm font-medium",
						onClick: () => setError(""),
						children: "Close"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "flex flex-wrap gap-2",
				"aria-label": "Plan steps",
				children: steps.map((label, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-full px-3 py-1 text-xs font-semibold " + (step === i + 1 ? "bg-primary text-primary-foreground" : "bg-muted"),
					"aria-current": step === i + 1 ? "step" : void 0,
					children: [
						i + 1,
						". ",
						label
					]
				}, label))
			}),
			step === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				role: "group",
				"aria-label": "Preview section",
				children: [steps.slice(0, 4).map((label, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: reviewSection === index + 1 ? "default" : "outline",
					"aria-pressed": reviewSection === index + 1,
					onClick: () => setReviewSection(index + 1),
					children: label
				}, label)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					disabled: isSaving,
					onClick: () => go(reviewSection),
					children: "Edit section"
				})]
			}),
			step === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				children: [
					"Select a section to review or edit before submitting.",
					(!heroFile && (removeHero || !existingHeroUrl) || [
						"mobileBanner",
						"mobileCard",
						"webThumbnail",
						"mobileThumbnail"
					].some((key) => !mediaFiles[key] && !initialPlan?.media?.[key])) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block",
						children: "Some optional images are missing. Review Media before publishing."
					}),
					[
						name,
						tagline,
						summary,
						longText
					].some((field) => Object.values(field).some((value) => !value?.trim())) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block",
						children: "Review missing translations in Content."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "grid gap-4",
				hidden: visibleSection !== 1,
				disabled: step !== 1 || isSaving,
				style: { display: visibleSection !== 1 ? "none" : void 0 },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-2 text-sm font-medium",
						children: ["Service *", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "rounded-md border bg-background p-2",
							required: true,
							disabled: isEdit,
							value: service?._id ?? "",
							onChange: (e) => selectService(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select an existing service"
							}), services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s._id,
								children: s.name
							}, s._id))]
						})]
					}),
					service && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-words text-sm",
						children: [
							service.serviceType === "third_party" ? "Third Party Service" : service.serviceType === "wahano" ? "WAHANO Service" : "Service type not set",
							" ",
							"· ",
							service.code,
							" ",
							service.integration === "lawyered" ? " · Lawyered" : service.integration === "subscription" ? " · Review subscriptions use Plans & pricing" : service.integration === "manual_badge" ? " · Manual verification" : " · No automatic activation",
							" ",
							service.externalServiceId && " · Service ID " + service.externalServiceId
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Plan details" }),
						service?.code === "SAFAR_SURAKSHA" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "providerPlanId",
									children: "Lawyered Plan ID"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "providerPlanId",
									inputMode: "numeric",
									value: product,
									onChange: (e) => setProduct(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Use the product ID assigned by Lawyered. Changes apply to new orders only."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Provider, visibility and price." })
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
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
												required: !initialPlan || initialPlan.purchaseCostPaise != null,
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
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
				hidden: visibleSection !== 2,
				disabled: step !== 2 || isSaving,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Images" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "JPG, PNG or WebP, up to 5 MB each. They are uploaded to ImageKit." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePicker, {
							id: "card-image",
							label: isEdit ? "Website featured image" : "Website featured image (required)",
							hint: "Shown on the plan card.",
							preview: cardPreview || existingCardUrl,
							disabled: isSaving,
							onChange: makeImageHandler(setCardFile, "Card image"),
							aspectClass: "aspect-[2/1]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePicker, {
							id: "hero-image",
							label: "Website banner image",
							hint: "Used as the hero image on the detail page.",
							preview: heroPreview || (removeHero ? "" : existingHeroUrl),
							disabled: isSaving,
							onChange: makeImageHandler(handleHeroFileChange, "Hero image"),
							onClear: handleHeroClear,
							showClear: Boolean(heroFile) || Boolean(existingHeroUrl) && !removeHero,
							aspectClass: "aspect-[8/3]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-3 text-sm font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								disabled: isSaving,
								checked: showOnHomepageSlider,
								onChange: (e) => setSlider(e.target.checked)
							}), "Show on Homepage Slider"]
						}),
						showOnHomepageSlider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Requires a website banner, an active plan and a live, web-visible service."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanMedia, {
							files: mediaFiles,
							save: saveMedia,
							initial: initialPlan,
							videos,
							edit: editVideos
						})
					]
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				hidden: visibleSection !== 3,
				disabled: step !== 3 || isSaving,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-4 break-all text-sm",
					children: [
						service?.code === "SAFAR_SURAKSHA" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							"Lawyered Plan ID ",
							product,
							" · "
						] }),
						service?.name,
						" · /",
						service?.slug,
						" · WAHANO ID ",
						service?._id,
						" ",
						service?.externalServiceId && " · Service ID " + service.externalServiceId
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Content (3 languages)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Every field is shown on the website in the language the visitor selects." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
							legend: "Title / plan name",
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
							legend: "Short description",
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
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
							legend: "Long description",
							idPrefix: "long-description",
							value: longText,
							onChange: updateLocalized(updateLong),
							maxLength: 1e4,
							multiline: true,
							disabled: isSaving,
							optional: true
						})
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-5",
				hidden: visibleSection !== 4,
				disabled: step !== 4 || isSaving,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"Highlights",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-normal text-muted-foreground",
							children: [
								"(",
								highlights.length,
								" · ",
								bannerCount,
								"/4 on banner)"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Short points with an icon, shown on the plan card and the detail page." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-5",
						children: [highlights.map((highlight, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 rounded-lg border bg-muted/20 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: !!highlight.showOnBanner,
										disabled: !highlight.showOnBanner && bannerCount >= 4,
										onChange: (e) => setHighlights(highlights.map((h, i) => i === index ? {
											...h,
											showOnBanner: e.target.checked
										} : h))
									}), "Show on Banner"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconPicker, {
										label: `Highlight ${index + 1} icon`,
										endpoint: "/api/admin/plan-icons",
										value: legacyIcons.includes(highlight.icon) ? "" : highlight.icon,
										onChange: (url) => updateHighlightIcon(index, url || "shield"),
										busy: iconBusy,
										setBusy: setIconBusy
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "ghost",
										size: "sm",
										onClick: () => removeHighlight(index),
										disabled: isSaving || highlights.length <= LIMITS.highlightsMin,
										"aria-label": `Remove highlight ${index + 1}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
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
								})
							]
						}, index)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: addHighlight,
							disabled: isSaving,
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
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconPicker, {
										label: `Benefit ${index + 1} icon`,
										endpoint: "/api/admin/plan-icons",
										value: benefit.icon ?? "",
										onChange: (icon) => setBenefits((rows) => rows.map((row, i) => i === index ? {
											...row,
											icon
										} : row)),
										busy: iconBusy,
										setBusy: setIconBusy
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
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
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										variant: "ghost",
										size: "sm",
										onClick: () => removeBenefit(index),
										"aria-label": `Remove benefit ${index + 1}`,
										disabled: isSaving,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove benefit"]
									})
								]
							}, index)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: addBenefit,
								disabled: isSaving,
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
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						type: "button",
						variant: "outline",
						disabled: isSaving,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/wahano-safar-suraksha-plans",
							children: "Cancel"
						})
					}),
					step > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: isSaving,
						onClick: () => go(step - 1),
						children: "Previous"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: isSaving,
						children: iconBusy ? "Processing icon…" : saving ? "Saving…" : step === 5 ? "Submit" : "Next"
					})
				]
			})
		]
	});
}
//#endregion
export { SafarSurakshaPlanForm as t };
