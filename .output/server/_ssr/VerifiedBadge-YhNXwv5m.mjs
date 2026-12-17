import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Ut as BadgeCheck } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VerifiedBadge-YhNXwv5m.js
var import_jsx_runtime = require_jsx_runtime();
function VerifiedBadge() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-info-50 px-2 py-0.5 align-middle text-xs font-semibold text-info-700",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, {
			className: "size-4 fill-info-600 text-info-50",
			"aria-hidden": "true"
		}), "Verified"]
	});
}
//#endregion
export { VerifiedBadge as t };
