import { _ as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { n as ROLE_HOME } from "./auth-BUnA4EVc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PrivateRoute-ywyKww1S.js
var import_jsx_runtime = require_jsx_runtime();
function PrivateRoute({ allowedRoles, children }) {
	const { user, status } = useAuth();
	if (status === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-8 w-8 animate-spin rounded-full border-2 border-border border-t-brand" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "Verifying your session..."
			})]
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: allowedRoles?.[0] === "driver" ? "/wahano/driver/login" : allowedRoles?.[0] === "on_role_agent" ? "/wahano/agent/login" : allowedRoles?.[0] === "off_role_agent" ? "/wahano/franchise/login" : "/login",
		replace: true
	});
	if (allowedRoles && !allowedRoles.includes(user.role)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: ROLE_HOME[user.role],
		replace: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
//#endregion
export { PrivateRoute as t };
