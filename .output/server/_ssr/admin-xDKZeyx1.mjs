import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { r as PrivateRoute } from "./avatar-D5UUCOnI.mjs";
import { t as AdminLayout } from "./AdminLayout-xii0VOrG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-xDKZeyx1.js
var import_jsx_runtime = require_jsx_runtime();
function AdminRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
		allowedRoles: [ROLES.ADMIN],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLayout, {})
	});
}
//#endregion
export { AdminRoute as component };
