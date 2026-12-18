import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as PrivateRoute } from "./PrivateRoute-ywyKww1S.mjs";
import { t as Complaints } from "./Complaints-D0RKwV5D.mjs";
import { t as Business } from "./Business-4mtYsLRI.mjs";
import { t as Payments } from "./Payments-7qjQ9OW2.mjs";
import { t as RegistrationRequests } from "./RegistrationRequests-DKZmpw0s.mjs";
import { t as ReviewPrices } from "./ReviewPrices-IErL5-Fp.mjs";
import { t as Reviews } from "./Reviews-CyPutGr1.mjs";
import { t as ServiceManager } from "./ServiceManager-01VxxboA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/review-desk-DnBN4ygD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Desk() {
	const { user, logout } = useAuth();
	const cache = useQueryClient();
	const access = user?.reviewPermissions ?? [];
	const hasReviews = access.some((k) => [
		"reviews",
		"subscriptions",
		"rides",
		"trials"
	].includes(k));
	const summaries = {
		Drivers: "drivers",
		Agents: "agents",
		Franchises: "franchises",
		Sales: "salesSummary",
		Commissions: "commissions"
	};
	const tabs = [
		...Object.keys(summaries).filter((t) => access.includes(summaries[t])),
		...access.includes("services") ? ["Manage services"] : [],
		...access.includes("registrations") ? ["Franchise requests"] : [],
		...access.includes("dashboard") ? ["Dashboard"] : [],
		...hasReviews ? ["Review operations"] : [],
		...access.includes("pricing") ? ["Plans and pricing"] : [],
		...access.includes("finance") ? ["Finance"] : [],
		...access.includes("complaints") ? ["Complaints"] : []
	];
	const [selected, select] = (0, import_react.useState)("");
	const tab = tabs.includes(selected) ? selected : tabs[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl space-y-6 p-4 sm:p-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-800 p-5 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold",
					children: "Wahano · Staff desk"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [user?.name, " · Sub-Admin"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: async () => {
						await logout();
						cache.clear();
					},
					children: "Sign out"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex flex-wrap gap-2",
				children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: t === tab ? "default" : "outline",
					onClick: () => select(t),
					children: t
				}, t))
			}),
			tab && summaries[tab] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Summary, { section: summaries[tab] }, tab) : tab === "Manage services" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceManager, {
				create: access.includes("createServices"),
				modify: access.includes("editServices")
			}) : tab === "Franchise requests" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegistrationRequests, { approveAllowed: access.includes("approveRegistrations") }) : tab === "Dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Business, {}) : tab === "Complaints" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Complaints, {}) : tab === "Finance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payments, {}) : tab === "Plans and pricing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, {}) : tab ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reviews, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No sections assigned." })
		]
	});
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
