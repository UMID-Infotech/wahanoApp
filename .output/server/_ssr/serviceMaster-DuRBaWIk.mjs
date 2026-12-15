import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serviceMaster-DuRBaWIk.js
var import_jsx_runtime = require_jsx_runtime();
function ServiceSelect({ services, value, onChange, all = false, disabled = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "grid gap-2 text-sm font-medium",
		children: ["Service", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			className: "h-10 max-w-full rounded-md border bg-background px-3",
			disabled,
			value,
			onChange: (e) => onChange(e.target.value),
			children: [
				all && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "*",
					children: "All services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: "General"
				}),
				services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
					value: s._id,
					children: [s.name, s.isActive ? "" : " (inactive)"]
				}, s._id))
			]
		})]
	});
}
async function getServices(admin = false) {
	return (await apiRequest(admin ? "/api/admin/services" : "/api/services")).services;
}
async function saveService(item) {
	const { _id, ...body } = item;
	return (await apiRequest("/api/admin/services" + (_id ? "/" + _id : ""), {
		method: _id ? "PUT" : "POST",
		body
	})).service;
}
//#endregion
export { getServices as n, saveService as r, ServiceSelect as t };
