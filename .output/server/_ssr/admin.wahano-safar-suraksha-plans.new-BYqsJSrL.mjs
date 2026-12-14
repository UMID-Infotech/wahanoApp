import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as createInsurancePlan } from "./insurancePlanService-k9cUZR1b.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { t as InsurancePlanForm } from "./InsurancePlanForm-BGJFucIy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.wahano-safar-suraksha-plans.new-BYqsJSrL.js
var import_jsx_runtime = require_jsx_runtime();
function AddInsurancePlanPage() {
	const navigate = useNavigate();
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
				children: "Add Wahano Safar Suraksha Plan"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "The new plan appears in the Plans section of the Wahano Safar Suraksha page, and “Explore More” opens its detail page."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsurancePlanForm, {
			mode: "create",
			onSubmit: async (payload, cardFile, heroFile) => {
				if (!cardFile) throw new Error("Please choose a card image.");
				await createInsurancePlan(payload, cardFile, heroFile);
				await navigate({ to: "/admin/wahano-safar-suraksha-plans" });
			}
		})]
	});
}
//#endregion
export { AddInsurancePlanPage as component };
