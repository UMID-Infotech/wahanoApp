import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { N as Phone, Ot as ChevronRight } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-BV1RdD2G.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { n as ConfirmAction, r as PagedList, t as AdminSearch } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-YhNXwv5m.mjs";
import { i as states, n as panel, t as VerificationDetails } from "./VerificationDetails-Qz2nzfta.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driver-directory-YpYj1HVz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Directory() {
	const scope = useScope();
	const { data, error, refetch } = useQuery({
		queryKey: ["driver-directory", scope.code],
		queryFn: () => apiRequest("/api/admin/driver-directory?service=" + scope.code),
		gcTime: 0,
		retry: false
	});
	const [q, search] = (0, import_react.useState)(""), [badge, filterBadge] = (0, import_react.useState)(""), [filter, choose] = (0, import_react.useState)(""), [status, set] = (0, import_react.useState)(""), [id, open] = (0, import_react.useState)("");
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: error.message
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading drivers…" });
	const all = data.drivers;
	const account = (d) => d.blocked ? "blocked" : d.status;
	const rows = all.filter((d) => (!badge || (badge === "unverified" ? d.badge !== "verified" : badge === d.badge)) && (!filter || d.verification === filter) && (!status || account(d) === status) && [
		d.name,
		d.phone,
		d.email,
		d.registration
	].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Drivers"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-copy-600",
				children: "Verify profiles, manage accounts and check service access."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6",
				children: Object.entries({
					"": "All drivers",
					...states
				}).map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": value === filter,
					onClick: () => choose(value),
					className: "rounded-xl border p-4 text-left shadow-sm " + (value === filter ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-muted"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "mt-1 block text-2xl",
						children: value ? all.filter((d) => d.verification === value).length : all.length
					})]
				}, value))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => {
					filterBadge("pending");
					choose("");
					set("");
					search("");
					refetch();
				},
				children: [
					"Pending badge requests ·",
					" ",
					all.filter((d) => d.badge === "pending").length
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: panel,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 md:flex-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
							value: q,
							onChange: search,
							placeholder: "Name, mobile, email or vehicle"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Driver badge",
							className: select,
							value: badge,
							onChange: (e) => filterBadge(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All badges"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "verified",
									children: "Verified"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "unverified",
									children: "Not verified"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "pending",
									children: "Request pending"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "rejected",
									children: "Request rejected"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "removed",
									children: "Badge removed"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Account status",
							className: select,
							value: status,
							onChange: (e) => set(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All accounts"
							}), [
								"active",
								"inactive",
								"blocked",
								"pending",
								"suspended"
							].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: k,
								children: k
							}, k))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								set("");
								search("");
								choose("");
								filterBadge("");
							},
							children: "Reset filters"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					rows,
					empty: "No matching drivers.",
					children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "divide-y",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden grid-cols-[2fr_1fr_1fr_1fr_6rem] gap-3 rounded-md bg-muted p-3 text-xs font-medium lg:grid",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Driver" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Vehicle" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verification" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Account" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Details" })
							]
						}), items.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 items-center gap-3 py-3 text-sm lg:grid-cols-[2fr_1fr_1fr_1fr_6rem] lg:px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-2 min-w-0 break-words lg:col-span-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: d.name }),
										" ",
										d.badge === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {}),
										d.badge === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-info-700",
											children: ["Badge requested · ", stamp(d.badgeAt)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-copy-600",
											children: [
												d.phone,
												" · ",
												d.email,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												d.services?.join(" · ") || "Unassigned"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d.registration || "No vehicle" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-fit rounded-full px-2 py-1 text-xs font-medium " + (d.verification === "approved" ? "bg-success-50 text-success-800" : d.verification === "rejected" ? "bg-danger-50 text-danger-800" : "bg-info-50 text-info-800"),
									children: states[d.verification]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: account(d)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => open(d.id),
									children: ["View ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})]
								})
							]
						}, d.id))]
					})
				}, JSON.stringify([
					filter,
					status,
					q,
					badge
				]))]
			}),
			id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: true,
				onOpenChange: (v) => {
					if (!v) open("");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					className: "w-full overflow-y-auto sm:max-w-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Driver profile" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Full account · all services and verification history" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Details, {
						id,
						refresh: () => void refetch()
					})]
				})
			})
		]
	});
}
function Details({ id, refresh }) {
	const path = "/api/admin/driver-directory/" + id;
	const { data: p, error, refetch } = useQuery({
		queryKey: ["driver-profile", id],
		queryFn: () => apiRequest(path),
		gcTime: 0,
		retry: false,
		refetchOnWindowFocus: false
	});
	const [method, selectMethod] = (0, import_react.useState)(""), [remarks, write] = (0, import_react.useState)(""), [action, ask] = (0, import_react.useState)(""), [message, tell] = (0, import_react.useState)(""), [saving, busy] = (0, import_react.useState)(false);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: error.message
	});
	if (!p) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading details…" });
	const pending = ["pending", "resubmitted"].includes(p.verification);
	const changeStatus = action === "Activate" || action === "Deactivate";
	const now = Date.now();
	const safar = p.purchases.some((o) => o.status === "confirmed" && o.expiresAt && Date.parse(o.expiresAt) > now);
	const subscribed = p.subscriptions.some((s) => s.status === "active" && Date.parse(s.startsAt) <= now && Date.parse(s.endsAt) > now);
	async function save() {
		if (!p || saving) return;
		ask("");
		busy(true);
		tell("");
		try {
			await apiRequest(path + (changeStatus ? "/status" : "/decision"), changeStatus ? {
				method: "PATCH",
				body: { active: action === "Activate" }
			} : {
				method: "POST",
				body: {
					method,
					remarks,
					revision: p.revision,
					decision: action === "Approve" ? "approved" : "rejected"
				}
			});
			tell("Driver updated.");
			write("");
			selectMethod("");
		} catch (err) {
			tell(err instanceof Error ? err.message : "Could not save.");
		} finally {
			await refetch();
			refresh();
			busy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: panel,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 break-words",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-lg font-bold",
								children: [
									p.name,
									" ",
									p.badge === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p.email }),
							p.phone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								className: "mt-1 flex items-center gap-2 text-primary",
								href: "tel:" + p.phone,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { size: 14 }), p.phone]
							})
						]
					}), !p.blocked && ["inactive", "active"].includes(p.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: saving,
						variant: "outline",
						onClick: () => ask(p.status === "active" ? "Deactivate" : "Activate"),
						children: p.status === "active" ? "Deactivate" : "Activate"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Account · ", p.blocked ? "Blocked" : p.status] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeControl, {
				p,
				path,
				refresh: async () => {
					await refetch();
					refresh();
				}
			}, p.badgeRevision),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationDetails, {
				p,
				path
			}),
			pending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border bg-surface p-4 shadow-sm space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Manual verification"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs",
						children: "Complete the phone or video check before recording your decision."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Verification method",
						className: "h-10 rounded-lg border bg-surface px-3 text-sm w-full",
						value: method,
						onChange: (e) => selectMethod(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Choose completed check"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "phone",
								children: "Phone call"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "video",
								children: "Video verification"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						placeholder: "Remarks (required for rejection)",
						maxLength: 1e3,
						value: remarks,
						onChange: (e) => write(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: !method || saving,
							onClick: () => ask("Approve"),
							children: "Approve"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: !method || !remarks.trim() || saving,
							onClick: () => ask("Reject"),
							children: "Reject"
						})]
					})
				]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "rounded-lg bg-muted p-3",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: panel,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Service access"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Safar Suraksha ·",
						" ",
						!p.active ? "Account unavailable" : safar ? "Active cover" : "No active cover"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Review & Rating ·",
						" ",
						!p.reviewEligible ? "Requires active, approved profile" : subscribed ? "Active subscription" : p.remaining > 0 ? "Trial available" : "No active plan or trial"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs",
						children: ["Unused trial rides · ", p.remaining]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: panel,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Verification history"
					}),
					!p.history.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No decisions yet." }),
					p.history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "break-words",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: "capitalize",
								children: h.decision
							}),
							" · ",
							h.method,
							" ·",
							" ",
							h.reviewer,
							" · ",
							stamp(h.at),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.remarks })
						]
					}, i))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: panel,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Safar Suraksha purchases"
					}),
					!p.purchases.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No purchases." }),
					p.purchases.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "break-words",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: o.plan }),
							" · ₹",
							o.amount.toLocaleString("en-IN"),
							" · ",
							o.status,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								o.number,
								" · ",
								stamp(o.createdAt)
							] }),
							o.expiresAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Expires ", stamp(o.expiresAt)] })
						]
					}, o.number))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: panel,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Review subscriptions"
					}),
					!p.subscriptions.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No subscriptions." }),
					p.subscriptions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						s.plan,
						" · ",
						s.status,
						" · ",
						stamp(s.startsAt),
						" – ",
						stamp(s.endsAt)
					] }, i))
				]
			}),
			action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
				title: action + " " + p.name + "?",
				description: changeStatus ? "This changes account access. Purchases and verification history are retained." : action === "Reject" ? "The driver will see your remarks and can resubmit." : "This records your manual check. Subscription and trial limits still apply.",
				action,
				close: () => ask(""),
				confirm: () => void save()
			})
		]
	});
}
function BadgeControl({ p, path, refresh }) {
	const verified = p.badge === "verified";
	const [checked, check] = (0, import_react.useState)(verified);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, show] = (0, import_react.useState)("");
	async function save(state) {
		setBusy(true);
		try {
			await apiRequest(path + "/badge", {
				method: "PATCH",
				body: {
					state,
					revision: p.badgeRevision
				}
			});
		} catch (e) {
			show(e instanceof Error ? e.message : "Unable to save badge.");
		} finally {
			await refresh();
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: panel,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Verified Driver badge"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "This badge is shown to passengers. It does not change document approval, payments or ride access."
			}),
			p.badge === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-info-700",
				children: ["Request pending · ", p.badgeHistory[0]?.service]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked,
					disabled: busy,
					onChange: (e) => check(e.target.checked)
				}), "Mark as Verified Driver"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy || checked === verified,
					onClick: () => void save(checked ? "verified" : "removed"),
					children: verified ? "Remove badge" : "Save badge"
				}), p.badge === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					disabled: busy || checked,
					onClick: () => void save("rejected"),
					children: "Reject request"
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error
			}),
			p.badgeHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					"Badge history (",
					p.badgeHistory.length,
					")"
				]
			}), p.badgeHistory.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs break-words",
				children: [
					stamp(h.at),
					" · ",
					h.state,
					" ·",
					" ",
					h.by === p.id ? "Driver" : "Admin " + h.by,
					" ",
					h.service
				]
			}, i))] })
		]
	});
}
//#endregion
export { Directory as component };
