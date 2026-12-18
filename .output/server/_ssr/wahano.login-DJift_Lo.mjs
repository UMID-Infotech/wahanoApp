import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/wahano.login-DJift_Lo.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
	className: "min-h-screen grid place-items-center bg-background p-5",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "w-full max-w-sm space-y-4 bg-surface rounded-2xl border p-7",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-bold",
				children: "WAHANO · Sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Choose your account type" }),
			[
				"Driver",
				"Agent",
				"Franchise",
				"Admin"
			].map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/wahano/" + name.toLowerCase() + "/login",
				className: "block rounded-xl border p-3 font-medium hover:bg-brand-50",
				children: name === "Admin" ? "Admin / Sub-admin" : name
			}, name))
		]
	})
});
//#endregion
export { SplitComponent as component };
