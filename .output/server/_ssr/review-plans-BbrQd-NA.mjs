import { v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ReviewPrices } from "./ReviewPrices-IErL5-Fp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/review-plans-BbrQd-NA.js
var import_jsx_runtime = require_jsx_runtime();
function Plans() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, { back: () => void navigate({ to: "/admin/services" }) });
}
//#endregion
export { Plans as component };
