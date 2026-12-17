import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Kt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { a as updateAgent, n as getAgentById } from "./agentService-DiQrPG59.mjs";
import { t as Route } from "./edit-BpLt5T5J.mjs";
import { t as AgentForm } from "./AgentForm-Bxr2_1L1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/edit-kvFDfdR1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EditAgentPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const [agent, setAgent] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setIsLoading(true);
		setLoadError("");
		getAgentById(id).then((data) => {
			if (!cancelled) setAgent(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the agent.");
		}).finally(() => {
			if (!cancelled) setIsLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [id]);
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
					to: agent?.role === "off_role_agent" ? "/admin/franchises" : "/admin/agents",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}),
						"Back to ",
						agent?.role === "off_role_agent" ? "Franchises" : "Agents"
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: ["Edit ", agent?.role === "off_role_agent" ? "franchise" : "agent"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Update the partner's details and coupon. Leave the password blank to keep the current one."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Partner details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Change the partner's details, role or status." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2,
				3
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
		}) : loadError || !agent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError || "Agent not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentForm, {
			mode: "edit",
			initialAgent: agent,
			onSubmit: async (payload) => {
				await updateAgent(agent._id, payload);
				await navigate({ to: payload.role === "off_role_agent" ? "/admin/franchises" : "/admin/agents" });
			}
		}, agent._id) })] })]
	});
}
//#endregion
export { EditAgentPage as component };
