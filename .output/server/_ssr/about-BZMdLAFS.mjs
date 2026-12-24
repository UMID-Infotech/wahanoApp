import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { Et as CircleAlert, Tt as CircleCheck, et as Info, h as Trash2, j as Plus, pt as ExternalLink } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { n as getAdminAbout, r as saveAbout, t as ABOUT_QUERY_KEY } from "./useAbout-DhI_0oQz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/about-BZMdLAFS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	eyebrowMin: 2,
	eyebrowMax: 100,
	titleMin: 5,
	titleMax: 200,
	paragraphMin: 10,
	paragraphMax: 1e3,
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
	statsMax: 8
};
var CTA_TARGETS = [
	{
		id: "wahano-safar-suraksha-plans",
		label: "Wahano Safar Suraksha Plans"
	},
	{
		id: "wahano-safar-suraksha-education",
		label: "Education videos"
	},
	{
		id: "wahano-safar-suraksha-home",
		label: "Top of the page (hero)"
	},
	{
		id: "wahano-safar-suraksha-about",
		label: "About (this section)"
	},
	{
		id: "wahano-safar-suraksha-faq",
		label: "FAQs"
	},
	{
		id: "callback-request",
		label: "Callback request form"
	}
];
var LANGUAGES = [
	{
		key: "en",
		label: "English"
	},
	{
		key: "hi",
		label: "Hindi (हिंदी)"
	},
	{
		key: "hinglish",
		label: "Hinglish"
	}
];
var LANGUAGE_NAMES = {
	en: "English",
	hi: "Hindi",
	hinglish: "Hinglish"
};
var emptyText = () => ({
	en: "",
	hi: "",
	hinglish: ""
});
var copyText = (text) => ({
	en: text?.en ?? "",
	hi: text?.hi ?? "",
	hinglish: text?.hinglish ?? ""
});
var trimText = (text) => ({
	en: text.en.trim(),
	hi: text.hi.trim(),
	hinglish: text.hinglish.trim()
});
var checkText = (label, text, min, max) => {
	for (const { key } of LANGUAGES) {
		const length = text[key].trim().length;
		if (length < min || length > max) return `${label} (${LANGUAGE_NAMES[key]}) must be between ${min} and ${max} characters.`;
	}
	return "";
};
function LocalizedField({ id, legend, value, onChange, maxLength, disabled, multiline = false, rows = 3 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-3",
		disabled,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "text-sm font-medium",
			children: legend
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: multiline ? "space-y-3" : "grid gap-3 sm:grid-cols-3",
			children: LANGUAGES.map(({ key, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: `${id}-${key}`,
					className: "text-xs text-muted-foreground",
					children: label
				}), multiline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					id: `${id}-${key}`,
					value: value[key],
					onChange: (event) => onChange(key, event.target.value),
					rows,
					maxLength,
					required: true
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: `${id}-${key}`,
					value: value[key],
					onChange: (event) => onChange(key, event.target.value),
					maxLength,
					required: true
				})]
			}, key))
		})]
	});
}
function AboutForm({ initialAbout, onSubmit }) {
	const nextKey = (0, import_react.useRef)(0);
	const createKey = () => {
		nextKey.current += 1;
		return nextKey.current;
	};
	const [eyebrow, setEyebrow] = (0, import_react.useState)(copyText(initialAbout?.eyebrow));
	const [title, setTitle] = (0, import_react.useState)(copyText(initialAbout?.title));
	const [paragraphs, setParagraphs] = (0, import_react.useState)(() => initialAbout ? initialAbout.description.map((text) => ({
		key: createKey(),
		text: copyText(text)
	})) : [{
		key: createKey(),
		text: emptyText()
	}]);
	const [ctaLabel, setCtaLabel] = (0, import_react.useState)(copyText(initialAbout?.cta.label));
	const [ctaTarget, setCtaTarget] = (0, import_react.useState)(initialAbout?.cta.targetSection ?? "wahano-safar-suraksha-plans");
	const [quote, setQuote] = (0, import_react.useState)(copyText(initialAbout?.quote));
	const [stats, setStats] = (0, import_react.useState)(() => initialAbout ? initialAbout.stats.map((stat) => ({
		key: createKey(),
		value: stat.value,
		label: copyText(stat.label)
	})) : [
		0,
		1,
		2,
		3
	].map(() => ({
		key: createKey(),
		value: "",
		label: emptyText()
	})));
	const [hasSaved, setHasSaved] = (0, import_react.useState)(initialAbout !== null);
	const [updatedAt, setUpdatedAt] = (0, import_react.useState)(initialAbout?.updatedAt ?? null);
	const [error, setError] = (0, import_react.useState)("");
	const [success, setSuccess] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const markEdited = () => setSuccess("");
	const validate = () => {
		return [
			checkText("Eyebrow", eyebrow, LIMITS.eyebrowMin, LIMITS.eyebrowMax),
			checkText("Title", title, LIMITS.titleMin, LIMITS.titleMax),
			...paragraphs.map((paragraph, index) => checkText(`Paragraph ${index + 1}`, paragraph.text, LIMITS.paragraphMin, LIMITS.paragraphMax)),
			checkText("Button label", ctaLabel, LIMITS.ctaLabelMin, LIMITS.ctaLabelMax),
			checkText("Quote", quote, LIMITS.quoteMin, LIMITS.quoteMax),
			...stats.flatMap((stat, index) => {
				const valueLength = stat.value.trim().length;
				return [valueLength < LIMITS.statValueMin || valueLength > LIMITS.statValueMax ? `Stat ${index + 1} value must be between ${LIMITS.statValueMin} and ${LIMITS.statValueMax} characters.` : "", checkText(`Stat ${index + 1} label`, stat.label, LIMITS.statLabelMin, LIMITS.statLabelMax)];
			})
		].find((problem) => problem !== "") ?? "";
	};
	const scrollToTop = () => {
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleSubmit = async (event) => {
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
		const payload = {
			eyebrow: trimText(eyebrow),
			title: trimText(title),
			description: paragraphs.map((paragraph) => trimText(paragraph.text)),
			cta: {
				label: trimText(ctaLabel),
				targetSection: ctaTarget
			},
			quote: trimText(quote),
			stats: stats.map((stat) => ({
				value: stat.value.trim(),
				label: trimText(stat.label)
			}))
		};
		try {
			const saved = await onSubmit(payload);
			setHasSaved(true);
			setUpdatedAt(saved.updatedAt);
			setSuccess("About section saved. The changes are now live on the website.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save the About section.");
		} finally {
			setIsSaving(false);
			scrollToTop();
		}
	};
	const updateParagraph = (key, language, text) => {
		markEdited();
		setParagraphs((current) => current.map((item) => item.key === key ? {
			...item,
			text: {
				...item.text,
				[language]: text
			}
		} : item));
	};
	const addParagraph = () => {
		markEdited();
		setParagraphs((current) => [...current, {
			key: createKey(),
			text: emptyText()
		}]);
	};
	const removeParagraph = (key) => {
		markEdited();
		setParagraphs((current) => current.filter((item) => item.key !== key));
	};
	const updateStatValue = (key, value) => {
		markEdited();
		setStats((current) => current.map((item) => item.key === key ? {
			...item,
			value
		} : item));
	};
	const updateStatLabel = (key, language, text) => {
		markEdited();
		setStats((current) => current.map((item) => item.key === key ? {
			...item,
			label: {
				...item.label,
				[language]: text
			}
		} : item));
	};
	const addStat = () => {
		markEdited();
		setStats((current) => [...current, {
			key: createKey(),
			value: "",
			label: emptyText()
		}]);
	};
	const removeStat = (key) => {
		markEdited();
		setStats((current) => current.filter((item) => item.key !== key));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			success && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: success })] }),
			!hasSaved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: "Nothing has been saved here yet, so the website is showing its built-in default About content. Fill in the form and save to start managing the About section from this page." })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Heading" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "The small label above the title, and the main title of the section." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
					id: "about-eyebrow",
					legend: "Eyebrow (small label)",
					value: eyebrow,
					onChange: (language, text) => {
						markEdited();
						setEyebrow((current) => ({
							...current,
							[language]: text
						}));
					},
					maxLength: LIMITS.eyebrowMax,
					disabled: isSaving
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
					id: "about-title",
					legend: "Title",
					value: title,
					onChange: (language, text) => {
						markEdited();
						setTitle((current) => ({
							...current,
							[language]: text
						}));
					},
					maxLength: LIMITS.titleMax,
					disabled: isSaving,
					multiline: true,
					rows: 2
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Description" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
				"The paragraphs shown under the title (on larger screens). Add up to",
				" ",
				LIMITS.paragraphsMax,
				"."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-6",
				children: [paragraphs.map((paragraph, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 rounded-lg border p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
						id: `about-paragraph-${paragraph.key}`,
						legend: `Paragraph ${index + 1}`,
						value: paragraph.text,
						onChange: (language, text) => updateParagraph(paragraph.key, language, text),
						maxLength: LIMITS.paragraphMax,
						disabled: isSaving,
						multiline: true,
						rows: 3
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => removeParagraph(paragraph.key),
							disabled: isSaving || paragraphs.length <= LIMITS.paragraphsMin,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove paragraph"]
						})
					})]
				}, paragraph.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					onClick: addParagraph,
					disabled: isSaving || paragraphs.length >= LIMITS.paragraphsMax,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add paragraph"]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Button" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "The link under the description. Clicking it scrolls the visitor to another section of the page." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
					id: "about-cta-label",
					legend: "Button label",
					value: ctaLabel,
					onChange: (language, text) => {
						markEdited();
						setCtaLabel((current) => ({
							...current,
							[language]: text
						}));
					},
					maxLength: LIMITS.ctaLabelMax,
					disabled: isSaving
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "about-cta-target",
						className: "text-sm font-medium",
						children: "Scrolls to"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "about-cta-target",
						value: ctaTarget,
						onChange: (event) => {
							markEdited();
							setCtaTarget(event.target.value);
						},
						disabled: isSaving,
						className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm sm:max-w-sm",
						children: CTA_TARGETS.map((target) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: target.id,
							children: target.label
						}, target.id))
					})]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Highlighted quote" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "The sentence shown in the green box on the right." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
				id: "about-quote",
				legend: "Quote",
				value: quote,
				onChange: (language, text) => {
					markEdited();
					setQuote((current) => ({
						...current,
						[language]: text
					}));
				},
				maxLength: LIMITS.quoteMax,
				disabled: isSaving,
				multiline: true,
				rows: 3
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Stats" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
				"The coloured boxes on the right: a short value (like “24×7” or “100%”) with a label. They are shown two per row, so an even number (4 is ideal) looks best. Add up to ",
				LIMITS.statsMax,
				"."
			] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-6",
				children: [stats.map((stat, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 rounded-lg border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-semibold",
							children: ["Stat ", index + 1]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: `about-stat-${stat.key}-value`,
								className: "text-xs text-muted-foreground",
								children: "Value"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: `about-stat-${stat.key}-value`,
								value: stat.value,
								onChange: (event) => updateStatValue(stat.key, event.target.value),
								placeholder: "e.g. 24×7",
								maxLength: LIMITS.statValueMax,
								disabled: isSaving,
								className: "sm:max-w-xs",
								required: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedField, {
							id: `about-stat-${stat.key}-label`,
							legend: "Label",
							value: stat.label,
							onChange: (language, text) => updateStatLabel(stat.key, language, text),
							maxLength: LIMITS.statLabelMax,
							disabled: isSaving
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => removeStat(stat.key),
								disabled: isSaving || stats.length <= LIMITS.statsMin,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove stat"]
							})
						})
					]
				}, stat.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					onClick: addStat,
					disabled: isSaving || stats.length >= LIMITS.statsMax,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add stat"]
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 text-sm text-muted-foreground",
					children: [updatedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Last saved: ", new Date(updatedAt).toLocaleString()] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/#wahano-safar-suraksha-about",
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline",
						children: ["View on website", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : hasSaved ? "Save changes" : "Create About section"
				})]
			})
		]
	});
}
function AdminAboutPage() {
	const queryClient = useQueryClient();
	const [about, setAbout] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getAdminAbout().then((data) => {
			if (!cancelled) setAbout(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the About section.");
		}).finally(() => {
			if (!cancelled) setIsLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	const handleSubmit = async (payload) => {
		const saved = await saveAbout(payload);
		queryClient.setQueryData(ABOUT_QUERY_KEY, saved);
		return saved;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-3xl font-bold tracking-tight",
			children: "About Us"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-muted-foreground",
			children: "Edit the “About” section of the Wahano Safar Suraksha website, in English, Hindi and Hinglish. Changes appear on the website right after saving."
		})] }), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2,
				3
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 w-full bg-muted" }, row))
		}) : loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AboutForm, {
			initialAbout: about,
			onSubmit: handleSubmit
		})]
	});
}
//#endregion
export { AdminAboutPage as component };
