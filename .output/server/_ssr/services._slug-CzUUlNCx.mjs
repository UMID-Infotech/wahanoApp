import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as SafarSurakshaLanguageProvider } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { t as Detail } from "./ServiceContent-gW7Bunkd.mjs";
import { t as Route } from "./services._slug-CAJtenv1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/services._slug-CzUUlNCx.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	const { slug } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, { slug }) });
}
//#endregion
export { Page as component };
