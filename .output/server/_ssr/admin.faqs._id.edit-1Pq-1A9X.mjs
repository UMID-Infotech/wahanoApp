import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as ArrowLeft, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, o as CardDescription, s as CardHeader, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { t as Route } from "./admin.faqs._id.edit-CP_zNJBv.mjs";
import { t as FaqForm } from "./FaqForm-B5eeB5WY.mjs";
import { o as updateSafarSurakshaFaq, r as getAdminSafarSurakshaFaqById } from "./safarSurakshaFaqService-B5M0W3nY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.faqs._id.edit-1Pq-1A9X.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EditFaqPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const [faq, setFaq] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setIsLoading(true);
		setLoadError("");
		getAdminSafarSurakshaFaqById(id).then((data) => {
			if (!cancelled) setFaq(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the FAQ.");
		}).finally(() => {
			if (!cancelled) setIsLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				size: "sm",
				className: "-ml-3 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/admin/faqs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to FAQs"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Edit FAQ"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Update the question or answer. Changes appear on the website right after saving."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "FAQ details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Change the question and its answer in English, Hindi and Hinglish." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
		}) : loadError || !faq ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError || "FAQ not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FaqForm, {
			mode: "edit",
			initialFaq: faq,
			onSubmit: async (payload) => {
				await updateSafarSurakshaFaq(faq._id, payload);
				await navigate({ to: "/admin/faqs" });
			}
		}, faq._id) })] })]
	});
}
//#endregion
export { EditFaqPage as component };
