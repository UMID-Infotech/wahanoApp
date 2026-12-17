import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scope-B9NbQQzB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var Scope = (0, import_react.createContext)({
	reportHeader: null,
	setReportHeader: (_el) => {},
	shared: false,
	id: "",
	code: "",
	name: "All Services",
	services: [],
	choose: (_id) => {},
	refresh: () => {}
});
var useScope = () => (0, import_react.useContext)(Scope);
function remember(id) {
	try {
		sessionStorage.setItem("wahano.service", id);
	} catch {}
}
//#endregion
export { remember as n, useScope as r, Scope as t };
