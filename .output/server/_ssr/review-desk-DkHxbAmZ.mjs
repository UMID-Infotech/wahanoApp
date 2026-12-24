import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { r as PrivateRoute } from "./avatar-D5UUCOnI.mjs";
import { n as AdminShell, r as usePanelNavigation } from "./AdminLayout-DrnaGR6o.mjs";
import { t as Complaints } from "./Complaints-_o5wzfFV.mjs";
import { t as Business } from "./Business-CPStpW2F.mjs";
import { t as Payments } from "./Payments-CoUeup4e.mjs";
import { t as RegistrationRequests } from "./RegistrationRequests-94Ceby3c.mjs";
import { t as ReviewPrices } from "./ReviewPrices-B3a5O4AO.mjs";
import { t as Reviews } from "./Reviews-BxtviSyC.mjs";
import { t as ServiceManager } from "./ServiceManager-B743yXIB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/review-desk-DkHxbAmZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Desk() {
	const { user } = useAuth();
	const access = user?.reviewPermissions ?? [];
	const { active } = usePanelNavigation();
	const tab = active.link.path.slice(7);
	const summaries = {
		"driver-directory": "drivers",
		agents: "agents",
		franchises: "franchises",
		drivers: "salesSummary",
		"partner-commissions": "commissions"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminShell, { children: tab && summaries[tab] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, { section: summaries[tab] }, tab) : tab === "services" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceManager, {
		create: access.includes("createServices"),
		modify: access.includes("editServices")
	}) : tab === "registrations" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegistrationRequests, { approveAllowed: access.includes("approveRegistrations") }) : tab === "dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Business, {}) : tab === "complaints" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Complaints, {}) : tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payments, {}) : tab === "review-plans" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, {}) : tab === "reviews" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reviews, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No sections assigned." }) });
}
function Summary({ section }) {
	const { user } = useAuth();
	const [term, search] = (0, import_react.useState)("");
	const query = useQuery({
		queryKey: [
			"staff",
			user?.id,
			section
		],
		queryFn: () => apiRequest("/api/admin/staff/" + section)
	});
	if (query.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: query.error.message
	});
	if (!query.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" });
	const rows = query.data.rows.filter((row) => Object.values(row).join(" ").toLowerCase().includes(term.toLowerCase()));
	const keys = Object.keys(rows[0] ?? {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [
			["salesSummary", "commissions"].includes(section) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "All services · All time" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "search",
				"aria-label": "Search records",
				placeholder: "Search records",
				className: "rounded-lg border p-2",
				value: term,
				onChange: (e) => search(e.target.value)
			}),
			rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-auto max-h-[60vh]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted sticky top-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-3",
							children: k
						}, k)) })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
						className: "border-b",
						children: keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "p-3",
							children: row[k]
						}, k))
					}, i)) })]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No records found." })
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
	allowedRoles: ["sub_admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
});
//#endregion
export { SplitComponent as component };
