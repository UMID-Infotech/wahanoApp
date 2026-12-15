import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/salesPeriod-BDO9Wqnw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SalesPeriod = (0, import_react.createContext)(null);
function useSalesPeriod() {
	const state = (0, import_react.useContext)(SalesPeriod);
	if (!state) throw new Error("Sales period requires the admin layout.");
	return state;
}
//#endregion
export { useSalesPeriod as n, SalesPeriod as t };
