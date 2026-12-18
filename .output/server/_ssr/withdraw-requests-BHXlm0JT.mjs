import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Et as CircleCheck } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Bn7lBN56.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/withdraw-requests-BHXlm0JT.js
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
async function decideWithdrawal(item, status, value, remarks, paidAt) {
	return apiRequest("/api/admin/withdrawals/" + item._id + "/status", {
		method: "PATCH",
		body: {
			status,
			attempt: item.attempt,
			...status === "rejected" ? { reason: value } : status === "paid" ? {
				transactionId: value,
				remarks,
				paidAt: paidAt ? (/* @__PURE__ */ new Date(paidAt + "+05:30")).toISOString() : void 0
			} : {}
		}
	});
}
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
		value: "approved",
		label: "Approved"
	},
	{
		value: "rejected",
		label: "Rejected"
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
	const [action, act] = (0, import_react.useState)("approved");
	const [remarks, note] = (0, import_react.useState)(""), [paidAt, when] = (0, import_react.useState)("");
	const openDialog = (item, status) => {
		act(status);
		note("");
		when("");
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
		if (action === "rejected" && !trimmed) {
			setTransactionError("Give a rejection reason.");
			return;
		}
		if (action === "paid" && !TRANSACTION_ID_PATTERN.test(trimmed)) {
			setTransactionError("Enter the transaction ID (3 to 100 letters, numbers or . _ - / with no spaces).");
			return;
		}
		setError("");
		setMessage("");
		setIsUpdating(true);
		try {
			await decideWithdrawal(target, action, trimmed, remarks, paidAt);
			setMessage(`${formatRupees(target.amount)} ${action} for ${target.agent?.name ?? "the agent"}.`);
			setTarget(null);
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not update the status.");
			setTarget(null);
		} finally {
			setIsUpdating(false);
		}
	};
	const scope = useScope();
	const linked = (data?.withdrawals ?? []).filter((w) => !scope.id || w.sale);
	const amount = (status) => linked.filter((w) => w.status === status).reduce((n, w) => n + w.amount, 0);
	const withdrawals = linked.filter((item) => filter === "all" || item.status === filter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Withdraw Requests"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Approve or reject requests. Record a payment only after transferring funds manually."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					{
						title: "Pending requests",
						value: String(linked.filter((w) => w.status === "pending").length)
					},
					{
						title: "Pending amount",
						value: formatRupees(amount("pending"))
					},
					{
						title: "Approved, awaiting payment",
						value: formatRupees(amount("approved"))
					},
					{
						title: "Total paid",
						value: formatRupees(amount("paid"))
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
					children: item.agent.role === "on_role_agent" ? "Agent" : ROLE_LABELS.off_role_agent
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
						children: formatDate(item.paidAt || item.processedAt)
					})]
				}) : item.status === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "destructive",
					children: "Rejected"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-48 whitespace-normal break-words",
					children: item.reason
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: item.status === "approved" ? "Approved" : "Pending"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: item.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => openDialog(item, "approved"),
							children: "Approve"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => openDialog(item, "rejected"),
							children: "Reject"
						})]
					}) : item.status === "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => openDialog(item, "paid"),
						children: "Mark as Paid"
					}) : item.remarks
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: action === "paid" ? "Record payment" : action === "approved" ? "Approve withdrawal?" : "Reject withdrawal?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
							target?.agent?.name,
							" · ",
							formatRupees(target?.amount ?? 0),
							" ·",
							" ",
							target?.sale?.applicationNumber,
							".",
							" ",
							action === "approved" ? "Approval does not transfer funds. Verify the account before continuing." : action === "paid" ? "Confirm a completed manual transfer." : "The partner will see this reason and can resubmit."
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								action !== "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "transactionId",
									children: action === "paid" ? "Transaction ID" : "Rejection reason"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "transactionId",
									value: transactionId,
									onChange: (e) => {
										setTransactionId(e.target.value);
										setTransactionError("");
									},
									autoFocus: true,
									maxLength: action === "paid" ? 100 : 500
								})] }),
								action === "paid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "paidAt",
										children: "Payment time (IST, blank for now)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "datetime-local",
										step: 1,
										id: "paidAt",
										value: paidAt,
										onChange: (e) => when(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "remarks",
										children: "Remarks (optional)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "remarks",
										maxLength: 500,
										value: remarks,
										onChange: (e) => note(e.target.value)
									})
								] }),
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
