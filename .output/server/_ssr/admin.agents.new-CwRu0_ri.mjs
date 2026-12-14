import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { a as CardContent, c as CardTitle, i as Card, o as CardDescription, s as CardHeader } from "./card--Q7lB3LI.mjs";
import { t as AgentForm } from "./AgentForm-B-KSATsO.mjs";
import { t as createAgent } from "./agentService-DKvW3TG_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.agents.new-CwRu0_ri.js
var import_jsx_runtime = require_jsx_runtime();
function AddAgentPage() {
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
					to: "/admin/agents",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to Agents"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Add Agent"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Create an on-role or off-role agent together with their coupon. New agents and coupons are active by default."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Agent details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Fill in the agent's details and choose a role." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentForm, {
			mode: "create",
			onSubmit: async (payload) => {
				await createAgent({
					...payload,
					password: payload.password ?? ""
				});
				await navigate({ to: "/admin/agents" });
			}
		}) })] })]
	});
}
//#endregion
export { AddAgentPage as component };
