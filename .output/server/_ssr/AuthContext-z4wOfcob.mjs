import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthContext-z4wOfcob.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var AuthContext = (0, import_react.createContext)(null);
function useAuth() {
	const context = (0, import_react.useContext)(AuthContext);
	if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
	return context;
}
//#endregion
export { useAuth as n, AuthContext as t };
