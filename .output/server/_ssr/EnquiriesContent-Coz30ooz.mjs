import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { H as MessageCircle, N as Phone } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-BV1RdD2G.mjs";
import { r as PagedList, t as AdminSearch } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
import { c as updateEnquiry, i as assignEnquiries, n as FOLLOW_UP_STATUS_OPTIONS, o as listEnquiries, r as REMARK_MAX, t as ENQUIRY_STATUS_LABELS } from "./enquiryService-oYVBQzQd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/EnquiriesContent-Coz30ooz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
var dateIST = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
var blank = {
	q: "",
	status: "",
	from: "",
	to: "",
	owner: ""
};
function EnquiriesContent() {
	const { user } = useAuth();
	const admin = user?.role === "admin", franchise = user?.role === "off_role_agent";
	const { data, error, refetch } = useQuery({
		queryKey: [
			"callback-enquiries",
			user?.id,
			user?.role
		],
		enabled: !!user,
		queryFn: () => listEnquiries(admin),
		refetchInterval: 2e4,
		refetchOnWindowFocus: "always",
		gcTime: 0,
		retry: false
	});
	const [filters, set] = (0, import_react.useState)(blank), [picked, pick] = (0, import_react.useState)([]), [task, open] = (0, import_react.useState)(null), [notice, tell] = (0, import_react.useState)("");
	function filter(delta) {
		set({
			...filters,
			...delta
		});
		pick([]);
		tell("");
	}
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		children: [
			error.message,
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => void refetch(),
				children: "Retry"
			})
		]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		children: "Loading enquiries…"
	});
	const { enquiries, franchises } = data;
	const names = new Map(franchises.map((f) => [f._id, f.name]));
	const { q, status, from, to, owner } = filters;
	const rows = enquiries.filter((e) => {
		const day = dateIST.format(new Date(e.createdAt));
		return (!from || day >= from) && (!to || day <= to) && (!status || status === e.status) && (!owner || (owner === "assigned" ? !!e.assignedFranchise : owner === "unassigned" ? !e.assignedFranchise : e.assignedFranchise === owner)) && (e.name + " " + e.phone).toLowerCase().includes(q.trim().toLowerCase());
	});
	const assigned = rows.filter((e) => e.assignedFranchise).length;
	const count = (s) => rows.filter((e) => e.status === s).length;
	const totals = {
		Total: rows.length,
		New: count("new"),
		Assigned: assigned,
		Unassigned: rows.length - assigned,
		Connected: count("connected"),
		"Call back later": count("call_back_later")
	};
	function toggle(ids, on) {
		pick(on ? [.../* @__PURE__ */ new Set([...picked, ...ids])] : picked.filter((id) => !ids.includes(id)));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Enquiries"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-copy-600",
					children: franchise ? "Callback requests assigned to you" : "Safar Suraksha callback requests"
				})] }), admin && picked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => pick([]),
						children: "Clear selection"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => open({
							kind: "assign",
							ids: picked
						}),
						children: [
							"Assign selected (",
							picked.length,
							")"
						]
					})]
				})]
			}),
			admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6",
				children: Object.entries(totals).map(([label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border bg-surface p-4 shadow-sm first:bg-primary first:text-primary-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "text-2xl",
						children: n
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-xl border bg-surface p-4 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid items-end gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
								placeholder: "Name or mobile",
								value: q,
								onChange: (q) => filter({ q })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: select + " w-full",
								"aria-label": "Filter status",
								value: status,
								onChange: (e) => filter({ status: e.target.value }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All statuses"
								}), Object.entries(ENQUIRY_STATUS_LABELS).map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: v,
									children: l
								}, v))]
							}),
							!franchise && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-10 rounded-lg border bg-surface px-3 text-sm w-full",
								"aria-label": "Filter assignment",
								value: owner,
								onChange: (e) => filter({ owner: e.target.value }),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All assignments"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "assigned",
										children: "Assigned"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "unassigned",
										children: "Unassigned"
									}),
									franchises.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: f._id,
										children: f.name
									}, f._id))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Received from (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: from,
								max: to,
								onChange: (e) => filter({ from: e.target.value })
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Through (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								value: to,
								min: from,
								onChange: (e) => filter({ to: e.target.value })
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => filter(blank),
								children: "Reset filters"
							})
						]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-sm text-success-800",
						children: notice
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
						rows,
						empty: "No matching enquiries.",
						children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "w-full text-left text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "bg-muted text-xs text-copy-600",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											"aria-label": "Select page",
											checked: items.every((r) => picked.includes(r._id)),
											onChange: (e) => toggle(items.map((r) => r._id), e.target.checked)
										})
									}), [
										"Customer",
										"Assigned to",
										"Status",
										"Comment",
										"Last updated",
										"Actions"
									].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "p-3",
										children: l
									}, l))] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-b last:border-0 hover:bg-muted/40",
									children: [
										admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												"aria-label": "Select " + r.name,
												type: "checkbox",
												checked: picked.includes(r._id),
												onChange: (e) => toggle([r._id], e.target.checked)
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "min-w-40 max-w-56 break-words p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.name }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "mt-1 flex items-center gap-3 text-primary",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
														className: "flex items-center gap-1",
														href: "tel:+91" + r.phone,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { size: 14 }), r.phone]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
														"aria-label": "WhatsApp " + r.name,
														href: "https://wa.me/91" + r.phone,
														target: "_blank",
														rel: "noreferrer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { size: 16 })
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: stamp(r.createdAt) })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "min-w-28 p-3",
											children: r.assignedFranchise ? names.get(r.assignedFranchise) ?? "Unavailable" : "Unassigned"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full border px-2 py-1 text-xs whitespace-nowrap " + STATUS_BADGE_CLASS[r.status],
												children: ENQUIRY_STATUS_LABELS[r.status]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "min-w-36 max-w-64 p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "line-clamp-3 break-words",
												children: r.comment || "—"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "min-w-32 p-3",
											children: [r.lastUpdatedByName || "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
												className: "block",
												children: stamp(r.updatedAt)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "p-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => open({
														kind: "edit",
														row: r
													}),
													children: "Update"
												}), admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => open({
														kind: "assign",
														ids: [r._id]
													}),
													children: r.assignedFranchise ? "Reassign" : "Assign"
												})]
											})
										})
									]
								}, r._id)) })]
							})
						})
					}, JSON.stringify(filters))
				]
			}),
			task && (task.kind === "assign" || enquiries.some((r) => r._id === task.row._id)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
				task,
				admin,
				franchises,
				close: () => open(null),
				refresh: () => void refetch(),
				done: (message) => {
					tell(message);
					pick([]);
					open(null);
					refetch();
				}
			})
		]
	});
}
function Editor({ task, admin, franchises, close, done, refresh }) {
	const [search, find] = (0, import_react.useState)(""), [owner, choose] = (0, import_react.useState)(""), [saving, busy] = (0, import_react.useState)(false), [error, warn] = (0, import_react.useState)("");
	const [status, change] = (0, import_react.useState)(task.kind === "edit" && task.row.status !== "new" ? task.row.status : "");
	const [comment, write] = (0, import_react.useState)(task.kind === "edit" ? task.row.comment : "");
	async function submit(e) {
		e.preventDefault();
		if (saving) return;
		busy(true);
		warn("");
		try {
			if (task.kind === "assign" && owner) {
				const { changed } = await assignEnquiries(task.ids, owner === "none" ? null : owner);
				done(changed ? "Assignments updated: " + changed : "Assignment unchanged.");
			} else if (task.kind === "edit" && status) {
				await updateEnquiry(admin, task.row._id, {
					status,
					remark: comment,
					updatedAt: task.row.updatedAt
				});
				done("Enquiry updated.");
			}
		} catch (err) {
			warn(err instanceof Error ? err.message : "Unable to save.");
			refresh();
		} finally {
			busy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: true,
		onOpenChange: (v) => {
			if (!v && !saving) close();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: "w-full overflow-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: task.kind === "edit" ? "Update enquiry" : "Assign franchise" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: task.kind === "edit" ? task.row.name + " · " + task.row.phone : task.ids.length + " selected. Changing the assignment removes the previous franchise’s access." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "mt-6 space-y-4 text-sm",
				children: [
					task.kind === "edit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block",
							children: ["Call status", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								required: true,
								className: select + " mt-2 w-full",
								value: status,
								onChange: (e) => change(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Choose a status"
								}), FOLLOW_UP_STATUS_OPTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s.value,
									children: s.label
								}, s.value))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block",
							children: [
								"Comment",
								status === "connected" ? " (required)" : "",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									className: "mt-2",
									rows: 6,
									required: status === "connected",
									maxLength: REMARK_MAX,
									value: comment,
									onChange: (e) => write(e.target.value)
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs",
							children: [
								"Saving replaces the current comment. ",
								comment.length,
								"/",
								REMARK_MAX
							]
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search name, city or state",
						"aria-label": "Search franchises",
						value: search,
						onChange: (e) => {
							find(e.target.value);
							choose("");
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block",
						children: ["Franchise", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: select + " mt-2 w-full",
							required: true,
							value: owner,
							onChange: (e) => choose(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Choose a franchise"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "none",
									children: "Remove assignment"
								}),
								franchises.filter((f) => f.available && (f.name + " " + f.location).toLowerCase().includes(search.toLowerCase().trim())).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: f._id,
									children: [f.name, f.location].filter(Boolean).join(" · ")
								}, f._id))
							]
						})]
					})] }),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-danger-800",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: saving || status === "connected" && !comment.trim(),
						type: "submit",
						children: "Save changes"
					})
				]
			})]
		})
	});
}
//#endregion
export { EnquiriesContent as t };
