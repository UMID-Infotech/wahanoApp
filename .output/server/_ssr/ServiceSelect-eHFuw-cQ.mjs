import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ServiceSelect-eHFuw-cQ.js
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
//#endregion
export { ServiceSelect as t };
