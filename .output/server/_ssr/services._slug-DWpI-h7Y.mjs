import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as SafarSurakshaLanguageProvider } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { t as Detail } from "./ServiceContent-RNB9pCZW.mjs";
import { t as Route } from "./services._slug-B3Bgy2-S.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/services._slug-DWpI-h7Y.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	const { slug } = Route.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, { slug }) });
}
//#endregion
export { Page as component };
