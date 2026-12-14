import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as ArrowLeft, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { r as getAdminSafarSurakshaPlanById, s as updateSafarSurakshaPlan } from "./safarSurakshaPlanService-CUbBWTX2.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { n as AlertDescription, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { t as Route } from "./admin.wahano-safar-suraksha-plans._id.edit-DwfauFI0.mjs";
import { t as SafarSurakshaPlanForm } from "./SafarSurakshaPlanForm-BoF3aXcs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.wahano-safar-suraksha-plans._id.edit-DKmmFPsI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EditSafarSurakshaPlanPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setIsLoading(true);
		setLoadError("");
		getAdminSafarSurakshaPlanById(id).then((data) => {
			if (!cancelled) setPlan(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the plan.");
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
					to: "/admin/wahano-safar-suraksha-plans",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to plans"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Edit Wahano Safar Suraksha Plan"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Update the plan details. Changes appear on the Wahano Safar Suraksha page right after saving."
			})] })]
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 w-full bg-muted" }, row))
		}) : loadError || !plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError || "Plan not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaPlanForm, {
			mode: "edit",
			initialPlan: plan,
			onSubmit: async (payload, cardFile, heroFile) => {
				await updateSafarSurakshaPlan(plan._id, payload, cardFile, heroFile);
				await navigate({ to: "/admin/wahano-safar-suraksha-plans" });
			}
		}, plan._id)]
	});
}
//#endregion
export { EditSafarSurakshaPlanPage as component };
