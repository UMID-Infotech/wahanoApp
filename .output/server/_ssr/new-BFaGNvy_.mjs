import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Bt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as createCoupon } from "./couponService-PlaGMt4p.mjs";
import { t as CouponForm } from "./CouponForm-Ca6ihqvd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-BFaGNvy_.js
var import_jsx_runtime = require_jsx_runtime();
function AddCouponPage() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				size: "sm",
				className: "-ml-3 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/admin/coupons",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to Coupons"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Add Coupon"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Create an admin coupon, or a referral coupon for an agent. The amount is taken off the driver's total when they purchase a plan."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CouponForm, {
			mode: "create",
			onSubmit: async (payload) => {
				await createCoupon(payload);
				await navigate({ to: "/admin/coupons" });
			}
		})]
	});
}
//#endregion
export { AddCouponPage as component };
