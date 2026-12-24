import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-akYOgVWB.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { n as getMySafarSuraksha, t as RenewButton } from "./driverService-Ch2QH03h.mjs";
import { t as DriverLayout } from "./DriverLayout-DZ5g8Lpl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/plans-gakmiAkt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var formatDate = (iso) => new Date(iso).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric"
});
var formatDays = (days) => `${days} ${days === 1 ? "day" : "days"}`;
function DriverPlansContent() {
	const [plans, setPlans] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		getMySafarSuraksha().then((result) => active && setPlans(result.plans)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load your plans.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Plans"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "All the Wahano Safar Suraksha plans you have purchased."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "My Wahano Safar Suraksha Plans" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
			}) : plans.length === 0 ? !error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg border border-dashed",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "You have not purchased any plan yet."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/wahano-safar-suraksha",
						children: "View plans"
					})
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Provider" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Application No." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Purchased" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Expires" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Renew"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: plans.map((item) => {
				const red = item.needsRenewal;
				const pending = item.activationStatus === "pending" || item.activationStatus === "attention";
				const muted = red ? "" : "text-muted-foreground";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					className: red ? "bg-destructive/10 text-destructive hover:bg-destructive/15" : void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: item.planName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: muted,
							children: item.providerName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: `font-mono text-xs ${muted}`,
							children: item.applicationNumber
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: muted,
							children: pending ? "—" : formatDate(item.startDate)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: muted,
							children: pending ? "—" : formatDate(item.expiryDate)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: item.activationStatus === "attention" ? "Contact support" : "Activation pending"
						}) : item.activationStatus === "scheduled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: "Scheduled"
						}) : !item.isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: item.isRenewed ? "outline" : "destructive",
							children: item.isRenewed ? "Renewed" : "Expired"
						}) : item.isExpiringSoon && !item.isRenewed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "destructive",
							className: "text-paper",
							children: ["Expires in ", formatDays(item.daysLeft)]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: "Active" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: red && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RenewButton, { plan: item })
						})
					]
				}, item.applicationNumber);
			}) })] }) })] })
		]
	});
}
function DriverPlans() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverPlansContent, {}) });
}
//#endregion
export { DriverPlans as component };
