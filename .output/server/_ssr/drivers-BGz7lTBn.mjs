import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { St as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { n as useSalesPeriod } from "./salesPeriod-BDO9Wqnw.mjs";
import { n as includesDay } from "./period-Dgced7oj.mjs";
import { r as PagedList, t as AdminSearch } from "./AdminControls-CKzgtu2f.mjs";
import { n as getDriverRegistrations } from "./driverRegistrationService-BAP7qy9w.mjs";
import { t as PeriodPicker } from "./PeriodPicker-DQn46QJT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/drivers-BGz7lTBn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUS_BADGE_CLASS = {
	pending: "border-warning-300 bg-warning-50 text-warning-800",
	confirmed: "border-success-300 bg-success-50 text-success-800",
	cancelled: "border-danger-300 bg-danger-50 text-danger-800"
};
var formatRupees = (amount) => `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AdminDriversPage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let active = true;
		getDriverRegistrations().then((result) => active && setData(result)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load drivers.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, []);
	const { period, setPeriod } = useSalesPeriod();
	const [query, setQuery] = (0, import_react.useState)("");
	const registrations = (data?.registrations ?? []).filter((r) => includesDay(r.createdAt, period) && [
		r.applicationNumber,
		r.name,
		r.email,
		r.phone,
		r.planName,
		r.couponCode,
		r.status
	].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Purchases"
			}) }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
				"Safar Suraksha applications",
				" ",
				!isLoading && data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-normal text-muted-foreground",
					children: [
						"(",
						registrations.length,
						") ·",
						" ",
						registrations.filter((r) => r.couponCode).length,
						" with coupon"
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 pt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-full sm:max-w-xs",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
						value: query,
						onChange: setQuery,
						placeholder: "Search driver, plan or application"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
					value: period,
					onChange: setPeriod
				})]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : registrations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No applications match this period and search."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows: registrations,
				empty: "No applications found",
				children: (rows, offset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-12",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Registered" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Application" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact number" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Coupon code" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Discount"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Order total"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Upload/View"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((driver, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-muted-foreground",
						children: offset + index + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-sm text-muted-foreground",
						children: formatDate(driver.createdAt)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap font-mono text-xs",
						children: driver.applicationNumber
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "min-w-36 font-medium",
						children: driver.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `mailto:${driver.email}`,
						className: "text-sm underline-offset-4 hover:underline",
						children: driver.email
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `tel:+91${driver.phone}`,
							className: "text-sm underline-offset-4 hover:underline",
							children: ["+91 ", driver.phone]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "min-w-36",
						children: driver.planName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap font-mono font-semibold",
						children: driver.couponCode ?? "-"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-right",
						children: driver.couponCode ? formatRupees(driver.discountAmount) : "-"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-right font-semibold",
						children: formatRupees(driver.totalAmount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: `capitalize ${STATUS_BADGE_CLASS[driver.status]}`,
						children: driver.status
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-end gap-2 whitespace-nowrap",
						children: driver.document ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/drivers/$id/upload",
								params: { id: driver._id },
								children: "Re-upload"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/drivers/$id/view",
								params: { id: driver._id },
								children: "View"
							})
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/drivers/$id/upload",
								params: { id: driver._id },
								children: "Upload Document"
							})
						})
					}) })
				] }, driver._id)) })] })
			}, JSON.stringify([query, period])) })] })
		]
	});
}
//#endregion
export { AdminDriversPage as component };
