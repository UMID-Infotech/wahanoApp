import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { gt as CalendarClock, lt as CircleAlert, m as TriangleAlert, tt as ExternalLink, x as ShieldCheck } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-COTYEdBd.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { t as ROLES } from "./auth-Dkn3dxVW.mjs";
import { l as PrivateRoute } from "./separator-E2OyjtF-.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, r as AlertTitle, s as CardHeader, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { n as getMySafarSuraksha, t as RenewButton } from "./driverService-Dfp-A1zu.mjs";
import { t as DriverLayout } from "./DriverLayout-a-z4cekr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driver.dashboard-t3FCBtib.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var formatDate = (iso) => new Date(iso).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric"
});
var formatDays = (days) => `${days} ${days === 1 ? "day" : "days"}`;
function DriverDashboardContent() {
	const { user } = useAuth();
	const [safarSuraksha, setSafarSuraksha] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		getMySafarSuraksha().then((result) => active && setSafarSuraksha(result)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load your plan.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, []);
	if (!user) return null;
	const plan = safarSuraksha?.activePlan ?? null;
	const expiredPlan = safarSuraksha?.lastExpiredPlan ?? null;
	const expiringPlans = (safarSuraksha?.plans ?? []).filter((item) => item.isExpiringSoon && !item.isRenewed).sort((a, b) => a.daysLeft - b.daysLeft);
	const planExpiringSoon = Boolean(plan && plan.needsRenewal);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: "Dashboard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-muted-foreground",
					children: [
						"Welcome, ",
						user.name,
						"."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/",
						target: "_blank",
						rel: "noopener noreferrer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), "Visit website"]
					})
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			expiringPlans.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertTitle, { children: "Plan about to expire" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDescription, { children: [
						"Your ",
						item.planName,
						" plan is about to expire in",
						" ",
						formatDays(item.daysLeft),
						" (on ",
						formatDate(item.expiryDate),
						"). Renew it to stay covered."
					] })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RenewButton, {
					plan: item,
					className: "shrink-0 self-start sm:self-center"
				})]
			}, item.applicationNumber)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
					className: "flex flex-row items-center justify-between space-y-0 pb-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-sm font-medium",
						children: "Active Plan"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5 text-muted-foreground" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-40 bg-muted" }) : plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-2xl font-bold leading-tight",
					children: plan.planName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: [
						plan.providerName,
						" · Started ",
						formatDate(plan.startDate)
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-2xl font-bold leading-tight text-muted-foreground",
					children: "No active plan"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/wahano-safar-suraksha",
						children: "View plans"
					})
				})] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: planExpiringSoon ? "border-destructive/50 bg-destructive/5" : void 0,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
						className: "flex flex-row items-center justify-between space-y-0 pb-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
							className: "text-sm font-medium",
							children: "Renew Days Left"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: `h-5 w-5 ${planExpiringSoon ? "text-destructive" : "text-muted-foreground"}` })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-24 bg-muted" }) : plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `text-3xl font-bold ${planExpiringSoon ? "text-destructive" : ""}`,
							children: [
								plan.daysLeft,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-lg font-medium",
									children: plan.daysLeft === 1 ? "day" : "days"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: `mt-1 text-sm ${planExpiringSoon ? "text-destructive" : "text-muted-foreground"}`,
							children: ["Renew by ", formatDate(plan.expiryDate)]
						}),
						planExpiringSoon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RenewButton, {
							plan,
							className: "mt-3"
						})
					] }) : expiredPlan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-3xl font-bold text-destructive",
							children: "0 days"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: [
								expiredPlan.planName,
								" ended on",
								" ",
								formatDate(expiredPlan.expiryDate)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RenewButton, {
							plan: expiredPlan,
							className: "mt-3"
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-3xl font-bold text-muted-foreground",
						children: "—"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Get a plan to see your renewal date."
					})] }) })]
				})]
			})
		]
	});
}
function DriverDashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
		allowedRoles: [ROLES.DRIVER],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverDashboardContent, {}) })
	});
}
//#endregion
export { DriverDashboard as component };
