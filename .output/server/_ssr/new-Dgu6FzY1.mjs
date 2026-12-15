import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Nt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, o as CardDescription, s as CardHeader } from "./card-BXHB6AHf.mjs";
import { t as createAgent } from "./agentService-CSd7kEFa.mjs";
import { t as AgentForm } from "./AgentForm-RBrwAopA.mjs";
import { t as Route } from "./new-BUhgQJuv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-Dgu6FzY1.js
var import_jsx_runtime = require_jsx_runtime();
function AddAgentPage() {
	const { partner = "on_role_agent" } = Route.useSearch();
	const franchise = partner === "off_role_agent";
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				size: "sm",
				className: "-ml-3 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: franchise ? "/admin/franchises" : "/admin/agents",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}),
						"Back to ",
						franchise ? "Franchises" : "Agents"
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: ["Add ", franchise ? "franchise" : "agent"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Create a partner account and its coupon. Both are active by default."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Partner details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Fill in the agent's details and choose a role." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentForm, {
			mode: "create",
			defaultRole: partner,
			onSubmit: async (payload) => {
				await createAgent({
					...payload,
					password: payload.password ?? ""
				});
				await navigate({ to: payload.role === "off_role_agent" ? "/admin/franchises" : "/admin/agents" });
			}
		}) })] })]
	});
}
//#endregion
export { AddAgentPage as component };
