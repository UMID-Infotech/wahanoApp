import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BpruqQzF.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { U as IndianRupee, at as ClipboardCheck, bt as BriefcaseBusiness, f as UserPlus, g as Ticket, gt as CalendarClock, ht as Car, lt as CircleAlert, s as Users, x as ShieldCheck } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { r as ROLE_LABELS } from "./auth-Dkn3dxVW.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.dashboard-Cxno1LMW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getAdminDashboard = async () => {
	const data = await apiRequest("/api/admin/dashboard");
	return {
		stats: data.stats,
		recentUsers: data.recentUsers
	};
};
var STATUS_BADGE_VARIANT = {
	active: "default",
	pending: "secondary",
	inactive: "outline",
	suspended: "destructive"
};
var formatRupees = (amount) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
function AdminDashboard() {
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		getAdminDashboard().then((result) => active && setData(result)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load dashboard.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, []);
	const cards = [
		{
			title: "Total Users",
			value: data?.stats.totalUsers ?? 0,
			icon: Users
		},
		{
			title: "On-Role Agents",
			value: data?.stats.onRoleAgents ?? 0,
			icon: BriefcaseBusiness
		},
		{
			title: "Off-Role Agents",
			value: data?.stats.offRoleAgents ?? 0,
			icon: UserPlus
		},
		{
			title: "Active Wahano Safar Suraksha Plans",
			value: data?.stats.activeSafarSuraksha ?? 0,
			icon: ShieldCheck
		},
		{
			title: "Wahano Safar Suraksha Renewals Due",
			value: data?.stats.upcomingRenewals ?? 0,
			icon: CalendarClock
		},
		{
			title: "Total Revenue",
			value: formatRupees(data?.stats.totalRevenue ?? 0),
			icon: IndianRupee
		},
		{
			title: "Drivers",
			value: data?.stats.drivers ?? 0,
			icon: Car
		},
		{
			title: "Drivers Registered",
			value: data?.stats.driverRegistrations ?? 0,
			icon: ClipboardCheck
		},
		{
			title: "Registered With Coupon",
			value: data?.stats.couponRegistrations ?? 0,
			icon: Ticket
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Dashboard"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Welcome to Wahano administration."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3",
				children: cards.map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex flex-row items-center justify-between space-y-0 pb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-sm font-medium",
							children: item.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-muted-foreground" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-16 bg-muted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-3xl font-bold",
						children: item.value
					}) })] }, item.title);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Recent Users" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
			}) : !data || data.recentUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No users available yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Joined" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.recentUsers.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: user.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: user.email
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: ROLE_LABELS[user.role] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: STATUS_BADGE_VARIANT[user.status],
					className: "capitalize",
					children: user.status
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: new Date(user.createdAt).toLocaleDateString("en-IN")
				})
			] }, user._id)) })] }) })] })
		]
	});
}
//#endregion
export { AdminDashboard as component };
