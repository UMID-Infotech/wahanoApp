import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { n as AlertDescription, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/FaqForm-B5eeB5WY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	idMax: 80,
	questionMin: 5,
	questionMax: 300,
	answerMin: 10,
	answerMax: 2e3
};
var ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
var LANGUAGES = [
	{
		key: "en",
		label: "English",
		questionPlaceholder: "e.g. What is Safar Suraksha?",
		answerPlaceholder: "Write the answer in English."
	},
	{
		key: "hi",
		label: "Hindi (हिंदी)",
		questionPlaceholder: "जैसे: सफर सुरक्षा क्या है?",
		answerPlaceholder: "उत्तर हिंदी में लिखें।"
	},
	{
		key: "hinglish",
		label: "Hinglish",
		questionPlaceholder: "e.g. Safar Suraksha kya hai?",
		answerPlaceholder: "Answer Hinglish (Roman Hindi) mein likhein."
	}
];
var emptyText = () => ({
	en: "",
	hi: "",
	hinglish: ""
});
function FaqForm({ mode, initialFaq, onSubmit }) {
	const isEdit = mode === "edit";
	const [question, setQuestion] = (0, import_react.useState)(initialFaq?.question ?? emptyText());
	const [answer, setAnswer] = (0, import_react.useState)(initialFaq?.answer ?? emptyText());
	const [faqId, setFaqId] = (0, import_react.useState)(initialFaq?.id ?? "");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const validate = () => {
		for (const { key, label } of LANGUAGES) {
			const q = question[key].trim();
			const a = answer[key].trim();
			if (q.length < LIMITS.questionMin || q.length > LIMITS.questionMax) return `Question (${label}) must be between ${LIMITS.questionMin} and ${LIMITS.questionMax} characters.`;
			if (a.length < LIMITS.answerMin || a.length > LIMITS.answerMax) return `Answer (${label}) must be between ${LIMITS.answerMin} and ${LIMITS.answerMax} characters.`;
		}
		const id = faqId.trim();
		if (id && (id.length > LIMITS.idMax || !ID_PATTERN.test(id))) return "ID may only contain lowercase letters, numbers and hyphens (e.g. what-is-safar-suraksha).";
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
		const payload = {
			question: {
				en: question.en.trim(),
				hi: question.hi.trim(),
				hinglish: question.hinglish.trim()
			},
			answer: {
				en: answer.en.trim(),
				hi: answer.hi.trim(),
				hinglish: answer.hinglish.trim()
			}
		};
		if (faqId.trim()) payload.id = faqId.trim();
		try {
			await onSubmit(payload);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save FAQ.");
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
			LANGUAGES.map((language) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-4 rounded-lg border p-4",
				disabled: isSaving,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "px-2 text-sm font-semibold",
						children: language.label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: `question-${language.key}`,
							children: [
								"Question (",
								language.label,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `question-${language.key}`,
							value: question[language.key],
							onChange: (e) => setQuestion((current) => ({
								...current,
								[language.key]: e.target.value
							})),
							placeholder: language.questionPlaceholder,
							maxLength: LIMITS.questionMax,
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							htmlFor: `answer-${language.key}`,
							children: [
								"Answer (",
								language.label,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: `answer-${language.key}`,
							value: answer[language.key],
							onChange: (e) => setAnswer((current) => ({
								...current,
								[language.key]: e.target.value
							})),
							placeholder: language.answerPlaceholder,
							rows: 4,
							maxLength: LIMITS.answerMax,
							required: true
						})]
					})
				]
			}, language.key)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: "faq-id",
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
						id: "faq-id",
						value: faqId,
						onChange: (e) => setFaqId(e.target.value),
						placeholder: "e.g. what-is-safar-suraksha",
						maxLength: LIMITS.idMax,
						disabled: isSaving,
						className: "font-mono"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							"Lowercase letters, numbers and hyphens only.",
							" ",
							isEdit ? "Leave blank to keep the current ID." : "Leave blank to generate it from the English question."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/faqs",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : isEdit ? "Update FAQ" : "Save FAQ"
				})]
			})
		]
	});
}
//#endregion
export { FaqForm as t };
