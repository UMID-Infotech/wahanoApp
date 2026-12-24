import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as CircleAlert, nt as ImagePlus, r as WandSparkles } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { n as ImageHint } from "./ImageGuidance-NZeNWBzY.mjs";
import { a as useEducationCategories } from "./useEducationCategories-B42Re6oJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EducationVideoForm-BOhvlSbO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	idMax: 80,
	titleMax: 150,
	descriptionMax: 300,
	metaMax: 80
};
var MAX_IMAGE_SIZE = 5242880;
var ALLOWED_IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp"
];
var ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var DURATION_PATTERN = /^\d{1,3}:[0-5]\d$/;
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
var emptyLocalized = () => ({
	hinglish: "",
	hi: "",
	en: ""
});
var isYouTubeUrl = (value) => {
	try {
		const url = new URL(value);
		if (![
			"youtube.com",
			"www.youtube.com",
			"m.youtube.com",
			"youtu.be"
		].includes(url.hostname)) return false;
		if (url.hostname === "youtu.be") return url.pathname.length > 1;
		return Boolean(url.searchParams.get("v")) || url.pathname.startsWith("/embed/");
	} catch {
		return false;
	}
};
function LocalizedFields({ legend, value, onChange, maxLength, multiline = false, disabled, placeholders }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "space-y-3 rounded-lg border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: "px-1 text-sm font-medium",
			children: legend
		}), LANGUAGES.map(({ code, label }) => {
			const inputId = `${legend}-${code}`.toLowerCase().replace(/\s+/g, "-");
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
					placeholder: placeholders[code],
					rows: 2,
					maxLength,
					disabled,
					required: true
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: inputId,
					value: value[code],
					onChange: (event) => onChange(code, event.target.value),
					placeholder: placeholders[code],
					maxLength,
					disabled,
					required: true
				})]
			}, code);
		})]
	});
}
function EducationVideoForm({ mode, initialVideo, onSubmit }) {
	const isEdit = mode === "edit";
	const { categories: CATEGORY_OPTIONS } = useEducationCategories();
	const [category, setCategory] = (0, import_react.useState)(initialVideo?.category ?? CATEGORY_OPTIONS[0]?.id ?? "");
	const [episode, setEpisode] = (0, import_react.useState)(initialVideo ? String(initialVideo.episode) : "");
	const [duration, setDuration] = (0, import_react.useState)(initialVideo?.duration ?? "");
	const [youtubeUrl, setYoutubeUrl] = (0, import_react.useState)(initialVideo?.youtubeUrl ?? "");
	const [videoId, setVideoId] = (0, import_react.useState)(initialVideo?.id ?? "");
	const [title, setTitle] = (0, import_react.useState)(() => ({ ...initialVideo?.title ?? emptyLocalized() }));
	const [description, setDescription] = (0, import_react.useState)(() => ({ ...initialVideo?.description ?? emptyLocalized() }));
	const [meta, setMeta] = (0, import_react.useState)(() => ({ ...initialVideo?.meta ?? emptyLocalized() }));
	const existingThumbnail = initialVideo?.thumbnail ?? "";
	const [imageFile, setImageFile] = (0, import_react.useState)(null);
	const [imagePreview, setImagePreview] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!imageFile) {
			setImagePreview("");
			return;
		}
		const url = URL.createObjectURL(imageFile);
		setImagePreview(url);
		return () => URL.revokeObjectURL(url);
	}, [imageFile]);
	const updateLocalized = (setter) => (language, text) => setter((current) => ({
		...current,
		[language]: text
	}));
	const handleImageChange = (event) => {
		const file = event.target.files?.[0] ?? null;
		if (!file) {
			setImageFile(null);
			return;
		}
		if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
			setError("Featured image must be a JPG, PNG or WebP file.");
			event.target.value = "";
			setImageFile(null);
			return;
		}
		if (file.size > MAX_IMAGE_SIZE) {
			setError("Featured image must be 5 MB or smaller.");
			event.target.value = "";
			setImageFile(null);
			return;
		}
		setError("");
		setImageFile(file);
	};
	const handleAutoFillMeta = () => {
		const episodeNumber = Number(episode);
		if (!Number.isInteger(episodeNumber) || episodeNumber < 1 || !DURATION_PATTERN.test(duration.trim())) {
			setError("Enter a valid episode number and duration (mm:ss) first to auto-fill this field.");
			return;
		}
		const [minutesPart = "0"] = duration.trim().split(":");
		const minutes = Math.max(1, Number(minutesPart));
		setError("");
		setMeta({
			hinglish: `Episode ${episodeNumber} • ${minutes} min`,
			hi: `एपिसोड ${episodeNumber} • ${minutes} मिनट`,
			en: `Episode ${episodeNumber} • ${minutes} min`
		});
	};
	const validate = () => {
		const episodeNumber = Number(episode);
		const id = videoId.trim();
		for (const [label, field, max] of [
			[
				"Title",
				title,
				LIMITS.titleMax
			],
			[
				"Description",
				description,
				LIMITS.descriptionMax
			],
			[
				"Meta",
				meta,
				LIMITS.metaMax
			]
		]) for (const { code } of LANGUAGES) {
			const text = field[code].trim();
			if (!text) return `${label} (${LANGUAGE_NAMES[code]}) is required.`;
			if (text.length > max) return `${label} (${LANGUAGE_NAMES[code]}) must be ${max} characters or less.`;
		}
		if (!category) return "Please choose a category.";
		if (!Number.isInteger(episodeNumber) || episodeNumber < 1) return "Episode must be a whole number of 1 or more.";
		if (!DURATION_PATTERN.test(duration.trim())) return "Duration must look like 02:15 (mm:ss).";
		if (!isYouTubeUrl(youtubeUrl.trim())) return "Enter a valid YouTube video URL.";
		if (id && (id.length > LIMITS.idMax || !ID_PATTERN.test(id))) return "ID may only contain lowercase letters, numbers and hyphens (e.g. what-is-wahano).";
		if (!imageFile && !existingThumbnail) return "Please choose a featured image.";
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
		setIsSaving(true);
		const trimLocalized = (value) => ({
			hinglish: value.hinglish.trim(),
			hi: value.hi.trim(),
			en: value.en.trim()
		});
		const payload = {
			category,
			episode: Number(episode),
			duration: duration.trim(),
			title: trimLocalized(title),
			description: trimLocalized(description),
			meta: trimLocalized(meta),
			youtubeUrl: youtubeUrl.trim()
		};
		if (videoId.trim()) payload.id = videoId.trim();
		try {
			await onSubmit(payload, imageFile);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save video.");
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Video details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Category, episode, duration and the YouTube link." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "category",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									id: "category",
									value: category,
									onChange: (event) => setCategory(event.target.value),
									disabled: isSaving,
									className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
									children: CATEGORY_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: option.id,
										children: option.label.en
									}, option.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "episode",
									children: "Episode"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "episode",
									type: "number",
									min: 1,
									step: 1,
									value: episode,
									onChange: (event) => setEpisode(event.target.value),
									placeholder: "e.g. 5",
									disabled: isSaving,
									required: true
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "duration",
									children: "Duration (mm:ss)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "duration",
									value: duration,
									onChange: (event) => setDuration(event.target.value),
									placeholder: "e.g. 02:15",
									maxLength: 6,
									disabled: isSaving,
									required: true
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "youtube-url",
							children: "YouTube URL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "youtube-url",
							type: "url",
							value: youtubeUrl,
							onChange: (event) => setYoutubeUrl(event.target.value),
							placeholder: "https://www.youtube.com/watch?v=...",
							disabled: isSaving,
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: "video-id",
								children: [
									"ID",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: "(optional)"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "video-id",
								value: videoId,
								onChange: (event) => setVideoId(event.target.value),
								placeholder: "e.g. what-is-wahano",
								maxLength: LIMITS.idMax,
								disabled: isSaving,
								className: "font-mono"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Lowercase letters, numbers and hyphens only.",
									" ",
									isEdit ? "Leave blank to keep the current ID." : "Leave blank to generate it from the English title."
								]
							})
						]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Featured image" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["Shown as the video thumbnail. JPG, PNG or WebP, up to 5 MB — 16:9 works best. It is uploaded to ImageKit.", isEdit && " Choose a new file only if you want to replace the current image."] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aspect-video w-full max-w-sm overflow-hidden rounded-lg border bg-muted",
						children: imagePreview || existingThumbnail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: imagePreview || existingThumbnail,
							alt: "Featured image preview",
							className: "size-full object-cover"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex size-full flex-col items-center justify-center gap-2 text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "size-8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs",
								children: "No image selected"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "thumbnail",
						type: "file",
						accept: ALLOWED_IMAGE_TYPES.join(","),
						onChange: handleImageChange,
						disabled: isSaving,
						"aria-label": "Featured image",
						className: "max-w-sm cursor-pointer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: "thumbnail" })
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Content (3 languages)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Every field is shown on the website in the language the visitor selects." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Title",
						value: title,
						onChange: updateLocalized(setTitle),
						maxLength: LIMITS.titleMax,
						disabled: isSaving,
						placeholders: {
							hinglish: "Wahano kaun hai?",
							hi: "Wahano कौन है?",
							en: "What is Wahano?"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
						legend: "Description",
						value: description,
						onChange: updateLocalized(setDescription),
						maxLength: LIMITS.descriptionMax,
						multiline: true,
						disabled: isSaving,
						placeholders: {
							hinglish: "Aur drivers ke liye kyun bana hai?",
							hi: "और यह ड्राइवरों के लिए क्यों बनाया गया है?",
							en: "And why is it designed for drivers?"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalizedFields, {
							legend: "Meta line",
							value: meta,
							onChange: updateLocalized(setMeta),
							maxLength: LIMITS.metaMax,
							disabled: isSaving,
							placeholders: {
								hinglish: "Episode 1 • 2 min",
								hi: "एपिसोड 1 • 2 मिनट",
								en: "Episode 1 • 2 min"
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: handleAutoFillMeta,
							disabled: isSaving,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, {}), "Auto-fill from episode & duration"]
						})]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/education",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? isEdit ? "Saving changes..." : "Uploading & saving..." : isEdit ? "Update video" : "Save video"
				})]
			})
		]
	});
}
//#endregion
export { EducationVideoForm as t };
