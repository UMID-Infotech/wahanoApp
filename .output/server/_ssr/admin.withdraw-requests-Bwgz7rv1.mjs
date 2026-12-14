import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BpruqQzF.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { ct as CircleCheck, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { r as ROLE_LABELS } from "./auth-Dkn3dxVW.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card--Q7lB3LI.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
import { a as AlertDialogFooter, i as AlertDialogDescription, n as AlertDialogCancel, o as AlertDialogHeader, r as AlertDialogContent, s as AlertDialogTitle, t as AlertDialog } from "./alert-dialog-OxPFxaF0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.withdraw-requests-Bwgz7rv1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getWithdrawals = async () => {
	const data = await apiRequest("/api/admin/withdrawals");
	return {
		summary: data.summary,
		withdrawals: data.withdrawals
	};
};
var TRANSACTION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/]{2,99}$/;
var markWithdrawalPaid = async (withdrawalId, transactionId) => {
	await apiRequest(`/api/admin/withdrawals/${withdrawalId}/status`, {
		method: "PATCH",
		body: {
			status: "paid",
			transactionId
		}
	});
};
var FILTERS = [
	{
		value: "all",
		label: "All"
	},
	{
		value: "pending",
		label: "Pending"
	},
	{
		value: "paid",
		label: "Paid"
	}
];
var formatRupees = (amount) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AccountDetails({ account }) {
	if (!account) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "text-muted-foreground",
		children: "Not provided"
	});
	if (account.type === "upi") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-0.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "font-medium",
			children: ["UPI · ", account.holderName]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "font-mono text-xs text-muted-foreground",
			children: account.upiId
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-0.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "font-medium",
			children: [
				account.holderName,
				" · ",
				account.bankName
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "font-mono text-xs text-muted-foreground",
			children: [
				"A/C ",
				account.accountNumber,
				" · IFSC ",
				account.ifsc
			]
		})]
	});
}
function AdminWithdrawRequestsPage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [target, setTarget] = (0, import_react.useState)(null);
	const [isUpdating, setIsUpdating] = (0, import_react.useState)(false);
	const [transactionId, setTransactionId] = (0, import_react.useState)("");
	const [transactionError, setTransactionError] = (0, import_react.useState)("");
	const openPaidDialog = (item) => {
		setTransactionId("");
		setTransactionError("");
		setTarget(item);
	};
	const load = async () => {
		try {
			setData(await getWithdrawals());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load withdraw requests.");
		} finally {
			setIsLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const handleConfirmPaid = async (event) => {
		event.preventDefault();
		if (!target || isUpdating) return;
		const trimmed = transactionId.trim();
		if (!TRANSACTION_ID_PATTERN.test(trimmed)) {
			setTransactionError("Enter the transaction ID (3 to 100 letters, numbers or . _ - / with no spaces).");
			return;
		}
		setError("");
		setMessage("");
		setIsUpdating(true);
		try {
			await markWithdrawalPaid(target._id, trimmed);
			setMessage(`${formatRupees(target.amount)} marked as paid to ${target.agent?.name ?? "the agent"}.`);
			setTarget(null);
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not update the status.");
			setTarget(null);
		} finally {
			setIsUpdating(false);
		}
	};
	const withdrawals = (data?.withdrawals ?? []).filter((item) => filter === "all" || item.status === filter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Withdraw Requests"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Commission withdrawals requested by on-role and off-role agents. After you pay an agent, mark the request as paid."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-3",
				children: [
					{
						title: "Pending requests",
						value: String(data?.summary.pendingCount ?? 0)
					},
					{
						title: "Pending amount",
						value: formatRupees(data?.summary.pendingAmount ?? 0)
					},
					{
						title: "Total paid",
						value: formatRupees(data?.summary.paidAmount ?? 0)
					}
				].map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-sm font-medium",
						children: card.title
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-24 bg-muted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-3xl font-bold",
					children: card.value
				}) })] }, card.title))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row flex-wrap items-center justify-between gap-3 space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "All requests" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-2",
					children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: filter === item.value ? "default" : "outline",
						onClick: () => setFilter(item.value),
						children: item.label
					}, item.value))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : withdrawals.length === 0 ? !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No withdraw requests found."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Requested" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Agent" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Sale" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Amount" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Pay to" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Transaction ID" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Update status"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: withdrawals.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap text-muted-foreground",
					children: formatDate(item.requestedAt)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-medium",
					children: item.agent?.name ?? "Deleted agent"
				}), item.agent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-xs text-muted-foreground",
					children: item.agent.phone || item.agent.email
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: item.agent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: ROLE_LABELS[item.agent.role] ?? item.agent.role
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: item.sale ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-mono text-xs",
						children: item.sale.applicationNumber
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							item.sale.driverName,
							" · ",
							item.sale.planName
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted-foreground",
					children: "—"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-semibold",
					children: formatRupees(item.amount)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-56 text-sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountDetails, { account: item.account })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-mono text-xs",
					children: item.transactionId || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "-"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: item.status === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-0.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: "Paid" }), item.processedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: formatDate(item.processedAt)
					})]
				}) : item.status === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "destructive",
					children: "Rejected"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: "Pending"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: item.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => openPaidDialog(item),
						children: "Mark as Paid"
					})
				})
			] }, item._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: target !== null,
				onOpenChange: (open) => !open && !isUpdating && setTarget(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => void handleConfirmPaid(event),
					noValidate: true,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Mark as paid" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
							"Enter the transaction ID of the",
							" ",
							target ? formatRupees(target.amount) : "",
							" payment you made to",
							" ",
							target?.agent?.name ?? "the agent",
							". The status will change from Pending to Paid and the agent will see this transaction ID."
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "transactionId",
									children: "Transaction ID"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "transactionId",
									value: transactionId,
									onChange: (event) => {
										setTransactionId(event.target.value);
										setTransactionError("");
									},
									placeholder: "e.g. UTR123456789012",
									maxLength: 100,
									autoComplete: "off",
									autoFocus: true,
									disabled: isUpdating,
									"aria-invalid": Boolean(transactionError)
								}),
								transactionError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-sm text-destructive",
									children: transactionError
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
							type: "button",
							disabled: isUpdating,
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: isUpdating,
							children: isUpdating ? "Updating..." : "Submit"
						})] })
					]
				}) })
			})
		]
	});
}
//#endregion
export { AdminWithdrawRequestsPage as component };
