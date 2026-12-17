import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Et as CircleCheck } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-akYOgVWB.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as getMyEarnings, c as requestWithdrawal, r as formatRupees } from "./agentPanelService-CZ_LkcZV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentEarningsContent-CdRUOu3V.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var formatDate = (iso) => new Date(iso).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric"
});
var formatMonth = (month) => {
	const [year, monthNumber] = month.split("-").map(Number);
	return new Date(year ?? 1970, (monthNumber ?? 1) - 1, 1).toLocaleDateString("en-IN", {
		month: "short",
		year: "numeric"
	});
};
function WithdrawCell({ sale, isBusy, onRequest }) {
	const status = sale.withdrawal?.status;
	if (status === "approved") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "secondary",
		children: "Approved · Awaiting payment"
	});
	if (status === "pending") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "secondary",
		children: "Requested"
	});
	if (status === "paid") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: "Paid" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-end gap-2",
		children: [status === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "max-w-52 whitespace-normal break-words text-xs text-destructive",
			children: ["Rejected · ", sale.withdrawal?.reason || "You can request again"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			size: "sm",
			disabled: isBusy,
			onClick: () => onRequest(sale),
			children: isBusy ? "Requesting..." : "Request Withdraw"
		})]
	});
}
function AgentEarningsContent() {
	const { user } = useAuth();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [busyId, setBusyId] = (0, import_react.useState)("");
	const load = async () => {
		try {
			setData(await getMyEarnings());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load your earnings.");
		} finally {
			setIsLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const handleRequest = async (sale) => {
		setError("");
		setMessage("");
		setBusyId(sale.applicationId);
		try {
			await requestWithdrawal(sale.applicationId);
			setMessage(`Withdrawal of ${formatRupees(sale.commission)} requested.`);
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not request the withdrawal.");
		} finally {
			setBusyId("");
		}
	};
	const sales = data?.sales ?? [];
	const summary = data?.summary;
	const balance = {
		paid: 0,
		pending: 0,
		approved: 0,
		available: 0
	};
	for (const sale of data?.sales ?? []) {
		const status = sale.withdrawal?.status;
		balance[!status || status === "rejected" ? "available" : status] += Math.round(sale.commission * 100);
	}
	const isOffRole = user?.role === ROLES.OFF_ROLE_AGENT;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Earnings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Verified paid Safar Suraksha purchases with your code. Each sale keeps the rate in effect when paid."
			})] }),
			summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 xl:grid-cols-3",
				children: Object.entries({
					"Total earned": summary.totalEarned,
					"Available to request": balance.available / 100,
					Requested: balance.pending / 100,
					"Approved, awaiting payment": balance.approved / 100,
					Paid: balance.paid / 100,
					"Total unpaid": (balance.available + balance.pending + balance.approved) / 100
				}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-lg",
						children: formatRupees(v)
					})]
				}, k))
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "My Sales" }), summary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"This month: ",
					summary.thisMonthSales,
					" ",
					summary.thisMonthSales === 1 ? "sale" : "sales",
					" ·",
					" ",
					formatRupees(summary.thisMonthEarned),
					" earned"
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
			}) : sales.length === 0 ? !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No sales yet. Share your referral code with drivers to start earning."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Date" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Application No." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Driver" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
				isOffRole && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Sale of the month" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Commission" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Transaction ID" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Withdraw"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: sales.map((sale) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: formatDate(sale.soldAt)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-mono text-xs text-muted-foreground",
					children: sale.applicationNumber
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: sale.driverName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: sale.planName
				}),
				isOffRole && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "text-muted-foreground",
					children: [
						"#",
						sale.saleNumberInMonth,
						" · ",
						formatMonth(sale.month)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-semibold",
					children: formatRupees(sale.commission)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-mono text-xs text-muted-foreground",
					children: sale.withdrawal?.transactionId || "-"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WithdrawCell, {
						sale,
						isBusy: busyId === sale.applicationId,
						onRequest: (item) => void handleRequest(item)
					})
				})
			] }, sale.applicationId)) })] }) })] })
		]
	});
}
//#endregion
export { AgentEarningsContent as t };
