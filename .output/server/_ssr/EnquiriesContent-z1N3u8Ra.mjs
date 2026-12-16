import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as PhoneCall, L as MessageCircle, bt as CircleAlert, k as Phone } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Label } from "./label-SbPlZxIo.mjs";
import { t as Textarea } from "./textarea-C87ixh2x.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS, t as ROLES } from "./auth-Dj8-dzaH.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { a as SheetHeader, i as SheetFooter, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { n as FOLLOW_UP_STATUS_OPTIONS, r as REMARK_MAX, t as ENQUIRY_STATUS_LABELS } from "./enquiryService-CNnsjRf3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EnquiriesContent-z1N3u8Ra.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CALLED_BY_FILTER_OPTIONS = [
	{
		value: "all",
		label: "All (called by)"
	},
	{
		value: ROLES.ADMIN,
		label: "Admin"
	},
	{
		value: ROLES.ON_ROLE_AGENT,
		label: "On-role agent"
	},
	{
		value: ROLES.OFF_ROLE_AGENT,
		label: "Off-role agent"
	}
];
var STATUS_BADGE_CLASS = {
	new: "border-info-300 bg-info-50 text-info-800",
	connected: "border-success-300 bg-success-50 text-success-800",
	not_connected: "border-warning-300 bg-warning-50 text-warning-800",
	busy: "border-warning-300 bg-warning-50 text-warning-800",
	switched_off: "border-warning-300 bg-warning-50 text-warning-800",
	call_back_later: "border-review-300 bg-review-50 text-review-800",
	wrong_number: "border-danger-300 bg-danger-50 text-danger-800",
	not_interested: "border-danger-300 bg-danger-50 text-danger-800"
};
var selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
var formatDateTime = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
var getDialNumber = (phone) => {
	const digits = phone.replace(/\D/g, "");
	return digits.length > 10 ? digits.slice(-10) : digits;
};
var openLink = (url, newTab) => {
	const anchor = document.createElement("a");
	anchor.href = url;
	if (newTab) {
		anchor.target = "_blank";
		anchor.rel = "noopener noreferrer";
	}
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
};
var callLead = (phone) => openLink(`tel:+91${getDialNumber(phone)}`, false);
var whatsappLead = (enquiry) => {
	const message = `Hello ${enquiry.name}, this is Vahano. You recently sent us an enquiry on our website. How can we help you?`;
	openLink(`https://wa.me/91${getDialNumber(enquiry.phone)}?text=${encodeURIComponent(message)}`, true);
};
function StatusBadge({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: "outline",
		className: STATUS_BADGE_CLASS[status],
		children: ENQUIRY_STATUS_LABELS[status]
	});
}
function CalledBy({ followUp }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "leading-tight",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: followUp.calledByName
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-xs text-muted-foreground",
			children: ROLE_LABELS[followUp.calledByRole]
		})]
	});
}
function FollowUpSheet({ enquiry, onClose, onSave }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: enquiry !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
			className: "flex w-full flex-col sm:max-w-md",
			children: enquiry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FollowUpForm, {
				enquiry,
				onClose,
				onSave
			}, enquiry._id)
		})
	});
}
function FollowUpForm({ enquiry, onClose, onSave }) {
	const [status, setStatus] = (0, import_react.useState)("connected");
	const [remark, setRemark] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		const trimmedRemark = remark.trim();
		if (status === "connected" && !trimmedRemark) {
			setError("Please write a remark about the conversation.");
			return;
		}
		setError("");
		setIsSaving(true);
		try {
			await onSave(enquiry._id, {
				status,
				remark: trimmedRemark
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save the follow-up.");
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "flex h-full flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Follow up" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: [
				enquiry.name,
				" · +91 ",
				enquiry.phone
			] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 space-y-5 overflow-y-auto px-4 py-6",
				children: [
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
						variant: "destructive",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "follow-up-status",
							children: "Call status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "follow-up-status",
							value: status,
							onChange: (e) => setStatus(e.target.value),
							disabled: isSaving,
							className: selectClass,
							children: FOLLOW_UP_STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: option.value,
								children: option.label
							}, option.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
								htmlFor: "follow-up-remark",
								children: [
									"Remark",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-normal text-muted-foreground",
										children: status === "connected" ? "(required)" : "(optional)"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "follow-up-remark",
								value: remark,
								onChange: (e) => setRemark(e.target.value),
								placeholder: status === "connected" ? "What was the conversation about?" : "Anything worth noting about this call attempt",
								rows: 6,
								maxLength: REMARK_MAX,
								disabled: isSaving
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-right text-xs text-muted-foreground",
								children: [
									remark.length,
									"/",
									REMARK_MAX
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Your name and role are saved automatically as “Called by”."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetFooter, {
				className: "gap-2 sm:space-x-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					onClick: onClose,
					disabled: isSaving,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : "Save follow-up"
				})]
			})
		]
	});
}
function HistorySheet({ enquiry, onClose }) {
	const history = enquiry?.followUps ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: enquiry !== null,
		onOpenChange: (open) => !open && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: "flex w-full flex-col sm:max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Call history" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: enquiry ? `${enquiry.name} · +91 ${enquiry.phone}` : "" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 space-y-4 overflow-y-auto px-4 py-6",
				children: history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Nobody has called this lead yet."
				}) : history.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 rounded-lg border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: item.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: formatDateTime(item.createdAt)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Called by "
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: item.calledByName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										" ",
										"(",
										ROLE_LABELS[item.calledByRole],
										")"
									]
								})
							]
						}),
						item.remark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap text-sm",
							children: item.remark
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No remark."
						})
					]
				}, item._id))
			})]
		})
	});
}
function EnquiriesContent({ title = "Enquiry", description, loadEnquiries, saveFollowUp, showHistory, showCalledByFilter = false }) {
	const [enquiries, setEnquiries] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const [calledByFilter, setCalledByFilter] = (0, import_react.useState)("all");
	const [followUpTarget, setFollowUpTarget] = (0, import_react.useState)(null);
	const [historyTargetId, setHistoryTargetId] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		try {
			setEnquiries(await loadEnquiries());
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load enquiries.");
		} finally {
			setIsLoading(false);
		}
	}, [loadEnquiries]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const visibleEnquiries = (0, import_react.useMemo)(() => enquiries.filter((enquiry) => {
		if (statusFilter !== "all" && enquiry.status !== statusFilter) return false;
		if (showCalledByFilter && calledByFilter !== "all" && enquiry.lastFollowUp?.calledByRole !== calledByFilter) return false;
		return true;
	}), [
		enquiries,
		statusFilter,
		calledByFilter,
		showCalledByFilter
	]);
	const isFiltered = statusFilter !== "all" || showCalledByFilter && calledByFilter !== "all";
	const historyTarget = enquiries.find((enquiry) => enquiry._id === historyTargetId) ?? null;
	const handleSave = async (id, input) => {
		const updated = await saveFollowUp(id, input);
		setEnquiries((current) => current.map((item) => item._id === updated._id ? updated : item));
		setFollowUpTarget(null);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: description
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "space-y-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-row flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"All enquiries",
						" ",
						!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-normal text-muted-foreground",
							children: [
								"(",
								isFiltered ? `${visibleEnquiries.length} of ${enquiries.length}` : enquiries.length,
								")"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex w-full flex-col gap-2 sm:w-auto sm:flex-row",
						children: [showCalledByFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full sm:w-48",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "enquiry-called-by-filter",
								className: "sr-only",
								children: "Filter by called by"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "enquiry-called-by-filter",
								value: calledByFilter,
								onChange: (e) => setCalledByFilter(e.target.value),
								className: selectClass,
								children: CALLED_BY_FILTER_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: option.value,
									children: option.label
								}, option.value))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full sm:w-52",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "enquiry-status-filter",
								className: "sr-only",
								children: "Filter by status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "enquiry-status-filter",
								value: statusFilter,
								onChange: (e) => setStatusFilter(e.target.value),
								className: selectClass,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "All statuses"
								}), Object.keys(ENQUIRY_STATUS_LABELS).map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value,
									children: ENQUIRY_STATUS_LABELS[value]
								}, value))]
							})]
						})]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : visibleEnquiries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: enquiries.length === 0 ? "No enquiries yet. They appear here when a visitor fills the Contact form on the Wahano Safar Suraksha page." : "No enquiries match the selected filters."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-12",
					children: "#"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Received" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Mobile number" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Called by" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last remark" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last updated" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "min-w-72 text-right",
					children: "Action"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: visibleEnquiries.map((enquiry, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: index + 1
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap text-sm text-muted-foreground",
					children: formatDateTime(enquiry.createdAt)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-36 font-medium",
					children: enquiry.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `tel:+91${enquiry.phone}`,
						className: "text-sm underline-offset-4 hover:underline",
						children: ["+91 ", enquiry.phone]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: enquiry.status }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap",
					children: enquiry.lastFollowUp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalledBy, { followUp: enquiry.lastFollowUp }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "—"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-56 max-w-xs text-muted-foreground",
					children: enquiry.lastFollowUp?.remark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2",
						title: enquiry.lastFollowUp.remark,
						children: enquiry.lastFollowUp.remark
					}) : "—"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap text-sm text-muted-foreground",
					children: enquiry.lastFollowUp ? formatDateTime(enquiry.lastFollowUp.createdAt) : "—"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-end gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								onClick: () => setFollowUpTarget(enquiry),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, {}), "Follow up"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => callLead(enquiry.phone),
								"aria-label": `Call ${enquiry.name}`,
								title: `Call +91 ${enquiry.phone}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {}), "Call"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								className: "border-success-300 text-success-700 hover:bg-success-50 hover:text-success-800",
								onClick: () => whatsappLead(enquiry),
								"aria-label": `WhatsApp ${enquiry.name}`,
								title: `WhatsApp +91 ${enquiry.phone}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {}), "WhatsApp"]
							})
						]
					})
				})
			] }, enquiry._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FollowUpSheet, {
				enquiry: followUpTarget,
				onClose: () => setFollowUpTarget(null),
				onSave: handleSave
			}),
			showHistory && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistorySheet, {
				enquiry: historyTarget,
				onClose: () => setHistoryTargetId(null)
			})
		]
	});
}
//#endregion
export { EnquiriesContent as t };
