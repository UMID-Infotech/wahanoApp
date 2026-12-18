import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { r as PagedList } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RegistrationRequests-DKZmpw0s.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var path = "/api/admin/registrations";
function RegistrationRequests({ approveAllowed = true } = {}) {
	const { data, isPending, error, refetch } = useQuery({
		queryKey: ["registrations"],
		queryFn: () => apiRequest(path)
	});
	const [filter, set] = (0, import_react.useState)("pending"), [q, search] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false), [msg, show] = (0, import_react.useState)(""), [failure, fail] = (0, import_react.useState)("");
	const [choice, choose] = (0, import_react.useState)(null);
	const rows = (data?.rows ?? []).filter((u) => (filter === "all" || u.registration === filter) && [
		u.name,
		u.email,
		u.phone
	].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Registration requests"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Website applications are for franchises. Add internal agents from Agents."
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-success-700",
				children: msg
			}),
			choice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "max-w-xl space-y-4 rounded-2xl border bg-card p-6 shadow-sm",
				onSubmit: async (e) => {
					e.preventDefault();
					const fields = Object.fromEntries(new FormData(e.currentTarget));
					lock(true);
					fail("");
					try {
						await apiRequest("/api/admin/registrations/" + choice.user._id, {
							method: "PATCH",
							body: {
								...fields,
								decision: choice.approve ? "approved" : "rejected"
							}
						});
						show(choice.user.name + (choice.approve ? " approved. Franchise account activated." : " rejected."));
						choose(null);
						await refetch();
					} catch (e) {
						fail(e instanceof Error ? e.message : "Could not save.");
					} finally {
						lock(false);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-bold",
						children: [
							choice.approve ? "Approve" : "Reject",
							" ",
							choice.user.name,
							"?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						choice.user.email,
						" · ",
						choice.user.phone
					] }),
					choice.approve ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm",
							children: ["Referral code", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								name: "couponCode",
								className: "uppercase"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm",
							children: ["Customer discount (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								required: true,
								min: 1,
								step: ".01",
								name: "discountAmount"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Approval activates both the account and referral code."
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-2 text-sm",
						children: ["Rejection reason", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							name: "reason",
							required: true,
							maxLength: 500
						})]
					}),
					failure && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-danger",
						children: failure
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							disabled: busy,
							children: ["Confirm ", choice.approve ? "approval" : "rejection"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: busy,
							onClick: () => choose(null),
							children: "Cancel"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Search name, email or phone",
					className: "max-w-sm",
					value: q,
					onChange: (e) => search(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					"aria-label": "Registration status",
					className: select,
					value: filter,
					onChange: (e) => set(e.target.value),
					children: [
						"pending",
						"approved",
						"rejected",
						"all"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: k,
						children: k.charAt(0).toUpperCase() + k.slice(1)
					}, k))
				})]
			}), isPending ? "Loading…" : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error.message
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows,
				empty: "No matching registrations.",
				children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y rounded-2xl border bg-card px-5",
					children: items.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "flex flex-wrap items-center justify-between gap-4 py-5 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 space-y-1 break-words",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "font-semibold",
									children: [
										u.name,
										" ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "capitalize text-primary",
											children: u.registration
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									u.phone,
									" · ",
									u.email
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: [u.city, u.state].filter(Boolean).join(", ") }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: u.message }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Received ",
										stamp(u.createdAt),
										" ",
										u.reviewedAt && " · Reviewed " + stamp(u.reviewedAt)
									]
								}),
								u.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Reason · ", u.reason] })
							]
						}), approveAllowed && u.registration === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2",
							children: [true, false].map((approve) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: approve ? "default" : "outline",
								onClick: () => {
									choose({
										user: u,
										approve
									});
									fail("");
									show("");
								},
								children: approve ? "Approve" : "Reject"
							}, String(approve)))
						})]
					}, u._id))
				})
			}, q + filter)] })
		]
	});
}
//#endregion
export { RegistrationRequests as t };
