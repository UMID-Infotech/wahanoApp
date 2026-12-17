import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Et as CircleCheck } from "../_libs/lucide-react.mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { n as AlertDescription, t as Alert } from "./alert-JbV9qBbI.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-DOhZAhtG.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { t as Label } from "./label-SbPlZxIo.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { i as updateEducationCategories, r as getAdminEducationCategories, t as EDUCATION_CATEGORIES_QUERY_KEY } from "./useEducationCategories-BCHe53vC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/categories-CYn7b0N-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NAME_MAX = 40;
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
function AdminCategoriesPage() {
	const queryClient = useQueryClient();
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [success, setSuccess] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const load = async () => {
			try {
				const loaded = await getAdminEducationCategories();
				if (!cancelled) setCategories(loaded);
			} catch (err) {
				if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load categories.");
			} finally {
				if (!cancelled) setIsLoading(false);
			}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, []);
	const updateName = (id, language, text) => {
		setSuccess("");
		setCategories((current) => current.map((category) => category.id === id ? {
			...category,
			label: {
				...category.label,
				[language]: text
			}
		} : category));
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		for (const category of categories) for (const { code } of LANGUAGES) {
			const text = category.label[code].trim();
			if (!text) {
				setError(`Category “${category.id}”: ${LANGUAGE_NAMES[code]} name is required.`);
				return;
			}
			if (text.length > NAME_MAX) {
				setError(`Category “${category.id}”: ${LANGUAGE_NAMES[code]} name must be ${NAME_MAX} characters or less.`);
				return;
			}
		}
		setError("");
		setSuccess("");
		setIsSaving(true);
		try {
			const saved = await updateEducationCategories(categories.map((category) => ({
				id: category.id,
				label: {
					hinglish: category.label.hinglish.trim(),
					hi: category.label.hi.trim(),
					en: category.label.en.trim()
				}
			})));
			setCategories(saved);
			queryClient.setQueryData(EDUCATION_CATEGORIES_QUERY_KEY, saved);
			setSuccess("Category names saved.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save categories.");
		} finally {
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: "Category"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted-foreground",
					children: "Edit the names of the education video categories. They appear in the category dropdown when adding a video, and as the filter tabs in the Learn / Education section of the Wahano Safar Suraksha page."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: [
						"Note: the Wahano Safar Suraksha page shows each name in the language the visitor has selected, and the default language is",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: "Hinglish"
						}),
						". Edit all three names if you want the change to be visible in every language. The admin screens always show the English name."
					]
				})
			] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			success && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: success })] }),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-4",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 w-full bg-muted" }, row))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSubmit,
				className: "space-y-6",
				children: [categories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: category.label.en || category.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: [
					"Category ID: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono",
						children: category.id
					}),
					" ",
					"(cannot be changed)"
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "grid gap-4 sm:grid-cols-3",
					children: LANGUAGES.map(({ code, label }) => {
						const inputId = `category-${category.id}-${code}`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: inputId,
								className: "text-xs text-muted-foreground",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: inputId,
								value: category.label[code],
								onChange: (event) => updateName(category.id, code, event.target.value),
								maxLength: NAME_MAX,
								disabled: isSaving,
								required: true
							})]
						}, code);
					})
				})] }, category.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: isSaving || categories.length === 0,
						children: isSaving ? "Saving..." : "Save category names"
					})
				})]
			})
		]
	});
}
//#endregion
export { AdminCategoriesPage as component };
