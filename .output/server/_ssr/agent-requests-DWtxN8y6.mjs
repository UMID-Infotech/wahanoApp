import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Phone, F as Mail, at as ClipboardCheck, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BvybDGJw.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-DScuxeTE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agent-requests-DWtxN8y6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getAgentRequests = async () => {
	return (await apiRequest("/api/admin/agent-requests")).enquiries;
};
var updateAgentRequestFollowUp = async (_id, input) => {
	return (await apiRequest(`/api/admin/agent-requests/${_id}/follow-up`, {
		method: "PATCH",
		body: input
	})).enquiry;
};
var FOLLOW_UP_MESSAGE_MAX = 1e3;
var STATUS_LABEL = {
	pending: "Pending",
	connected: "Connected",
	not_connected: "Not connected"
};
var STATUS_BADGE_CLASS = {
	pending: "border-warning-300 bg-warning-50 text-warning-800",
	connected: "border-success-300 bg-success-50 text-success-800",
	not_connected: "border-danger-300 bg-danger-50 text-danger-800"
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
		value: "connected",
		label: "Connected"
	},
	{
		value: "not_connected",
		label: "Not connected"
	}
];
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AdminAgentRequestsPage() {
	const [enquiries, setEnquiries] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [status, setStatus] = (0, import_react.useState)(null);
	const [followUpMessage, setFollowUpMessage] = (0, import_react.useState)("");
	const [formError, setFormError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const loadEnquiries = (0, import_react.useCallback)(async () => {
		try {
			setEnquiries(await getAgentRequests());
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load enquiries.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadEnquiries();
	}, [loadEnquiries]);
	const counts = (0, import_react.useMemo)(() => ({
		all: enquiries.length,
		pending: enquiries.filter((item) => item.followUpStatus === "pending").length,
		connected: enquiries.filter((item) => item.followUpStatus === "connected").length,
		not_connected: enquiries.filter((item) => item.followUpStatus === "not_connected").length
	}), [enquiries]);
	const visibleEnquiries = filter === "all" ? enquiries : enquiries.filter((item) => item.followUpStatus === filter);
	const openFollowUp = (enquiry) => {
		setSelected(enquiry);
		setStatus(enquiry.followUpStatus === "pending" ? null : enquiry.followUpStatus);
		setFollowUpMessage(enquiry.followUpMessage);
		setFormError("");
	};
	const closeFollowUp = () => {
		if (isSaving) return;
		setSelected(null);
	};
	const handleSave = async () => {
		if (!selected) return;
		if (!status) {
			setFormError("Please choose Connected or Not connected.");
			return;
		}
		if (status === "connected" && !followUpMessage.trim()) {
			setFormError("Please add a message about the conversation.");
			return;
		}
		setFormError("");
		setIsSaving(true);
		try {
			const updated = await updateAgentRequestFollowUp(selected._id, {
				status,
				message: status === "connected" ? followUpMessage.trim() : ""
			});
			setEnquiries((current) => current.map((item) => item._id === updated._id ? updated : item));
			setSelected(null);
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Failed to save follow-up.");
		} finally {
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Agent Request Enquiries"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "People who asked to become an agent from the Wahano Safar Suraksha page. Update each one after you contact them."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "All enquiries" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					role: "group",
					"aria-label": "Filter by follow-up status",
					children: FILTERS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						size: "sm",
						variant: filter === item.value ? "default" : "outline",
						onClick: () => setFilter(item.value),
						"aria-pressed": filter === item.value,
						children: [
							item.label,
							" (",
							counts[item.value],
							")"
						]
					}, item.value))
				})]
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
					children: enquiries.length === 0 ? "No agent request enquiries yet." : "No enquiries match this filter."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-12",
					children: "#"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Received" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact number" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Message" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Follow-up" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-32 text-right",
					children: "Action"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: visibleEnquiries.map((enquiry, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: index + 1
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap text-sm text-muted-foreground",
					children: formatDate(enquiry.createdAt)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-36 font-medium",
					children: enquiry.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `mailto:${enquiry.email}`,
					className: "text-sm underline-offset-4 hover:underline",
					children: enquiry.email
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "whitespace-nowrap",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `tel:+91${enquiry.phone}`,
						className: "text-sm underline-offset-4 hover:underline",
						children: ["+91 ", enquiry.phone]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-56 max-w-xs text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2",
						title: enquiry.message,
						children: enquiry.message
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "min-w-44",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: STATUS_BADGE_CLASS[enquiry.followUpStatus],
						children: STATUS_LABEL[enquiry.followUpStatus]
					}), enquiry.followUpStatus === "connected" && enquiry.followUpMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 line-clamp-2 max-w-xs text-xs text-muted-foreground",
						title: enquiry.followUpMessage,
						children: enquiry.followUpMessage
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: enquiry.followUpStatus === "pending" ? "default" : "outline",
						size: "sm",
						onClick: () => openFollowUp(enquiry),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, {}), enquiry.followUpStatus === "pending" ? "Follow up" : "Update"]
					})
				})
			] }, enquiry._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: selected !== null,
				onOpenChange: (open) => !open && closeFollowUp(),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "right",
					className: "w-full overflow-y-auto sm:max-w-md",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "pr-6 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Follow-up" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Record whether you were able to reach this person." })]
					}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2 rounded-lg border bg-muted/40 p-4 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base font-semibold",
										children: selected.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "flex items-center gap-2 text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: `tel:+91${selected.phone}`,
											className: "hover:underline",
											children: ["+91 ", selected.phone]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "flex items-center gap-2 break-all text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: `mailto:${selected.email}`,
											className: "hover:underline",
											children: selected.email
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "whitespace-pre-wrap break-words border-t pt-2 text-muted-foreground",
										children: selected.message
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Were you able to connect?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-2",
									role: "radiogroup",
									"aria-label": "Follow-up status",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										role: "radio",
										"aria-checked": status === "connected",
										variant: status === "connected" ? "default" : "outline",
										onClick: () => setStatus("connected"),
										disabled: isSaving,
										children: "Connected"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										role: "radio",
										"aria-checked": status === "not_connected",
										variant: status === "not_connected" ? "default" : "outline",
										onClick: () => setStatus("not_connected"),
										disabled: isSaving,
										children: "Not connected"
									})]
								})]
							}),
							status === "connected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: "follow-up-message",
										children: "Message"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "follow-up-message",
										value: followUpMessage,
										onChange: (event) => setFollowUpMessage(event.target.value),
										placeholder: "What was discussed? Any next steps?",
										rows: 5,
										maxLength: FOLLOW_UP_MESSAGE_MAX,
										disabled: isSaving
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-right text-xs text-muted-foreground",
										children: [
											followUpMessage.length,
											"/",
											FOLLOW_UP_MESSAGE_MAX
										]
									})
								]
							}),
							formError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
								variant: "destructive",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: formError })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									onClick: closeFollowUp,
									disabled: isSaving,
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									onClick: handleSave,
									disabled: isSaving,
									children: isSaving ? "Saving..." : "Save follow-up"
								})]
							})
						]
					})]
				})
			})
		]
	});
}
//#endregion
export { AdminAgentRequestsPage as component };
