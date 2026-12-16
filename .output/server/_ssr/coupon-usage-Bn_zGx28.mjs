import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Ct as ChevronDown, bt as ChevronUp, yt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS } from "./auth-Dj8-dzaH.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { t as getCouponUsage } from "./driverRegistrationService-B40mfPOl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/coupon-usage-Bn_zGx28.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var formatRupees = (amount) => `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AdminCouponUsagePage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let active = true;
		getCouponUsage().then((result) => active && setData(result)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load coupon usage.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, []);
	const coupons = data?.coupons ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Coupon Usage"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "How many driver registrations each agent coupon has been used in. Cancelled orders are not counted."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
				"Coupons",
				" ",
				!isLoading && data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-normal text-muted-foreground",
					children: [
						"(",
						data.stats.couponsUsed,
						" of ",
						data.stats.totalCoupons,
						" used ·",
						" ",
						data.stats.totalRegistrations,
						" driver registrations)"
					]
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : coupons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No coupons created yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-12",
					children: "#"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Coupon code" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Agent" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Amount"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Driver registrations"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Total discount given"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Agent earned"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-40 text-right",
					children: "Drivers"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: coupons.map((coupon, index) => {
				const isOpen = openId === coupon._id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-muted-foreground",
						children: index + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-mono font-semibold",
						children: coupon.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "min-w-36 font-medium",
						children: coupon.agent?.name ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: "Admin"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: coupon.agent ? ROLE_LABELS[coupon.agent.role] : "Admin"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-right",
						children: formatRupees(coupon.couponAmount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right font-semibold",
						children: coupon.registrations
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-right",
						children: formatRupees(coupon.totalDiscount)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-right",
						children: formatRupees(coupon.totalCommission)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: `capitalize ${coupon.status === "active" ? "border-success-300 bg-success-50 text-success-800" : "border-danger-300 bg-danger-50 text-danger-800"}`,
						children: coupon.status
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							disabled: coupon.registrations === 0,
							"aria-expanded": isOpen,
							onClick: () => setOpenId(isOpen ? null : coupon._id),
							children: [isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {}), isOpen ? "Hide" : "View drivers"]
						})
					})
				] }), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 9,
					className: "bg-muted/40",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Registered" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Application" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Driver" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact number" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							className: "text-right",
							children: "Paid"
						})
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: coupon.drivers.map((driver) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-sm text-muted-foreground",
							children: formatDate(driver.createdAt)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap font-mono text-xs",
							children: driver.applicationNumber
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-medium",
							children: driver.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "whitespace-nowrap",
							children: ["+91 ", driver.phone]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: driver.planName }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-right",
							children: formatRupees(driver.totalAmount)
						})
					] }, driver.applicationNumber)) })] })
				})] })] }, coupon._id);
			}) })] }) })] })
		]
	});
}
//#endregion
export { AdminCouponUsagePage as component };
