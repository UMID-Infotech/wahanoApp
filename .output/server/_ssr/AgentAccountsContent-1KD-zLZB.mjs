import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as Landmark, Dt as CircleAlert, Et as CircleCheck, x as Smartphone } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Bn7lBN56.mjs";
import { i as getMyAccounts, l as setActiveAccount, n as deleteAccount, t as addAccount } from "./agentPanelService-DnVDXxr5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentAccountsContent-1KD-zLZB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EMPTY_FORM = {
	holderName: "",
	bankName: "",
	accountNumber: "",
	ifsc: "",
	upiId: ""
};
function AgentAccountsContent() {
	const [accounts, setAccounts] = (0, import_react.useState)([]);
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [type, setType] = (0, import_react.useState)("bank");
	const [form, setForm] = (0, import_react.useState)(EMPTY_FORM);
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [busyId, setBusyId] = (0, import_react.useState)("");
	const [accountToDelete, setAccountToDelete] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const load = async () => {
		try {
			setAccounts(await getMyAccounts());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load your accounts.");
		} finally {
			setIsLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const setField = (field, value) => setForm((current) => ({
		...current,
		[field]: value
	}));
	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		setMessage("");
		setIsSaving(true);
		try {
			await addAccount(type === "bank" ? {
				type,
				holderName: form.holderName,
				bankName: form.bankName,
				accountNumber: form.accountNumber,
				ifsc: form.ifsc
			} : {
				type,
				holderName: form.holderName,
				upiId: form.upiId
			});
			setForm(EMPTY_FORM);
			setMessage("Account added.");
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not add the account.");
		} finally {
			setIsSaving(false);
		}
	};
	const handleMakeActive = async (account) => {
		setError("");
		setMessage("");
		setBusyId(account._id);
		try {
			await setActiveAccount(account._id);
			setMessage("Active account updated.");
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not update the active account.");
		} finally {
			setBusyId("");
		}
	};
	const handleConfirmDelete = async () => {
		if (!accountToDelete) return;
		setError("");
		setMessage("");
		setIsDeleting(true);
		try {
			await deleteAccount(accountToDelete._id);
			setAccountToDelete(null);
			setMessage("Account removed.");
			await load();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Could not remove the account.");
			setAccountToDelete(null);
		} finally {
			setIsDeleting(false);
		}
	};
	const hasActive = accounts.some((account) => account.isActive);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Accounts"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-muted-foreground",
				children: [
					"Add the bank accounts or UPI ids where you want to receive your commission. The",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: "active"
					}),
					" account is the one you get paid on when you request a withdrawal."
				]
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Add account" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Your first account becomes active automatically." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void handleSubmit(event),
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: type === "bank" ? "default" : "outline",
							onClick: () => setType("bank"),
							disabled: isSaving,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, {}), "Bank account"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: type === "upi" ? "default" : "outline",
							onClick: () => setType("upi"),
							disabled: isSaving,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, {}), "UPI"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "holderName",
								children: type === "bank" ? "Account holder name" : "Name on UPI"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "holderName",
								value: form.holderName,
								onChange: (event) => setField("holderName", event.target.value),
								placeholder: "Full name",
								maxLength: 100,
								required: true,
								disabled: isSaving
							})]
						}), type === "bank" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "bankName",
									children: "Bank name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "bankName",
									value: form.bankName,
									onChange: (event) => setField("bankName", event.target.value),
									placeholder: "State Bank of India",
									maxLength: 100,
									required: true,
									disabled: isSaving
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "accountNumber",
									children: "Account number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "accountNumber",
									value: form.accountNumber,
									onChange: (event) => setField("accountNumber", event.target.value.replace(/\D/g, "")),
									inputMode: "numeric",
									placeholder: "9 to 18 digits",
									maxLength: 18,
									required: true,
									disabled: isSaving
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "ifsc",
									children: "IFSC code"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "ifsc",
									value: form.ifsc,
									onChange: (event) => setField("ifsc", event.target.value.toUpperCase()),
									placeholder: "SBIN0001234",
									maxLength: 11,
									required: true,
									disabled: isSaving
								})]
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "upiId",
								children: "UPI ID"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "upiId",
								value: form.upiId,
								onChange: (event) => setField("upiId", event.target.value.trim()),
								placeholder: "name@upi",
								maxLength: 170,
								required: true,
								disabled: isSaving
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: isSaving,
						children: isSaving ? "Adding..." : "Add account"
					})
				]
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "My accounts" }), !isLoading && accounts.length > 0 && !hasActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, {
				className: "text-destructive",
				children: "No account is active. Make one active to be able to request withdrawals."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [0, 1].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
			}) : accounts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-32 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "You have not added any account yet."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Holder" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Details" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "text-right",
					children: "Actions"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: accounts.map((account) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: account.type === "bank" ? "Bank" : "UPI"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-medium",
					children: account.holderName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: account.type === "bank" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: account.bankName }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-mono text-xs",
							children: [
								account.accountNumberMasked,
								" · ",
								account.ifsc
							]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs",
						children: account.upiId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: account.isActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: "Active" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: "Inactive"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-end gap-2 whitespace-nowrap",
					children: [!account.isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: busyId === account._id,
						onClick: () => void handleMakeActive(account),
						children: busyId === account._id ? "Saving..." : "Make active"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						className: "text-destructive hover:text-destructive",
						onClick: () => setAccountToDelete(account),
						children: "Remove"
					})]
				}) })
			] }, account._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: accountToDelete !== null,
				onOpenChange: (open) => !open && !isDeleting && setAccountToDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Remove this account?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					accountToDelete?.type === "bank" ? `${accountToDelete.bankName} ${accountToDelete.accountNumberMasked}` : accountToDelete?.upiId,
					" ",
					"will be removed. Withdrawals you already requested are not affected."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: isDeleting,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					className: "text-paper",
					onClick: () => void handleConfirmDelete(),
					disabled: isDeleting,
					children: isDeleting ? "Removing..." : "Yes, remove"
				})] })] })
			})
		]
	});
}
//#endregion
export { AgentAccountsContent as t };
