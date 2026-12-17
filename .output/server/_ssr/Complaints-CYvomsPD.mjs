import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { i as rangeFor, r as periods } from "./period-BiGaIXGv.mjs";
import { r as useScope } from "./scope-C92Sh6H8.mjs";
import { n as date } from "./purchases-CW8QUmoX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Complaints-CYvomsPD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/admin/complaints";
var initial = {
	q: "",
	status: "",
	service: "",
	...rangeFor("all")
};
var field = "min-w-0 rounded-lg border bg-card px-3 py-2 text-sm";
function Complaints() {
	const { user } = useAuth();
	const [driver, setDriver] = (0, import_react.useState)("");
	const [filters, set] = (0, import_react.useState)(initial);
	const [search, type] = (0, import_react.useState)("");
	const [page, go] = (0, import_react.useState)(1);
	const [selected, open] = (0, import_react.useState)("");
	const [notice, say] = (0, import_react.useState)("");
	const scope = useScope();
	const { mode, ...params } = filters;
	if (scope.id) params.service = scope.id;
	const path = base + (driver ? "/driver/" + driver : "") + "?" + new URLSearchParams({
		...params,
		page: String(page)
	});
	const { data, isPending, error, refetch } = useQuery({
		queryKey: [
			"complaints",
			user?.id,
			path
		],
		queryFn: () => apiRequest(path),
		retry: false
	});
	function update(change) {
		set({
			...filters,
			...change
		});
		go(1);
		open("");
		say("");
	}
	function reset(id = "") {
		setDriver(id);
		type("");
		update(initial);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: driver ? "Driver complaint history" : "Complaints & support"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [driver && data?.rows[0]?.name ? data.rows[0].name + " · " : "", "Submission dates in IST"]
				})] }), driver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => reset(),
					children: "All complaints"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					update({ q: search.trim() });
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						maxLength: 100,
						className: "min-w-0 rounded-lg border bg-card px-3 py-2 text-sm sm:col-span-2",
						"aria-label": "Search complaints",
						placeholder: "Complaint ID, driver, mobile or text",
						value: search,
						onChange: (e) => type(e.target.value)
					}),
					!scope.shared && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Service",
						className: field,
						disabled: !!scope.id,
						value: params.service,
						onChange: (e) => update({ service: e.target.value }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All services"
						}), data?.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s._id,
							children: s.name
						}, s._id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						"aria-label": "Submission date",
						className: field,
						value: mode,
						onChange: (e) => update(rangeFor(e.target.value)),
						children: Object.entries(periods).map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: k,
							children: label
						}, k))
					}),
					mode === "custom" && ["from", "to"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-xs capitalize",
						children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							className: field,
							value: filters[k],
							onChange: (e) => update({ [k]: e.target.value })
						})]
					}, k)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Search"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => reset(driver),
						children: "Clear filters"
					})
				]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: notice
			}),
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading complaints…" }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => void refetch(),
				children: [error.message, " · Retry"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Filter by status",
					className: "grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6",
					children: Object.entries({
						"": data.total,
						...data.counts
					}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-pressed": filters.status === k,
						onClick: () => update({ status: k }),
						className: "rounded-xl border p-3 text-left text-sm " + (filters.status === k ? "bg-brand-800 text-primary-foreground" : "bg-card hover:bg-muted"),
						children: [k || "All statuses", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "block text-2xl tabular-nums",
							children: v
						})]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "divide-y rounded-xl border bg-card",
					children: [!data.rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-5",
						children: "No matching complaints."
					}), data.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "min-w-0 p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "grid w-full min-w-0 gap-3 text-left sm:grid-cols-2 lg:grid-cols-4",
							"aria-expanded": selected === r.id,
							onClick: () => {
								say("");
								open(selected === r.id ? "" : r.id);
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "break-words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.name || "Driver unavailable" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										r.phone || "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "break-words",
									children: [
										r.service || "Service unavailable",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										date(r.created)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block break-all text-xs text-muted-foreground",
										children: ["CMP-", r.id]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "line-clamp-2 break-words",
										children: r.description
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "lg:text-right",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.status }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "underline",
											children: selected === r.id ? "Hide details" : "View details"
										})
									]
								})
							]
						}), selected === r.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComplaintDetails, {
							id: r.id,
							manage: user?.role === "admin" || !!user?.reviewPermissions?.includes("manageComplaints"),
							history: driver ? void 0 : () => reset(r.driver),
							saved: (message) => {
								say(message);
								if (filters.status) {
									set({
										...filters,
										status: ""
									});
									go(1);
									open("");
								}
							}
						})]
					}, r.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: page === 1,
							onClick: () => {
								go(page - 1);
								open("");
							},
							children: "Previous"
						}),
						data.matched,
						" ",
						data.matched === 1 ? "complaint" : "complaints",
						" · Page ",
						page,
						" of ",
						Math.max(1, Math.ceil(data.matched / 20)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: page * 20 >= data.matched,
							onClick: () => {
								go(page + 1);
								open("");
							},
							children: "Next"
						})
					]
				})
			] })
		]
	});
}
function ComplaintDetails({ id, manage, history, saved }) {
	const cache = useQueryClient();
	const path = "/api/admin/complaints/" + id;
	const { data, error, isPending, refetch } = useQuery({
		queryKey: [
			"complaints",
			"detail",
			id
		],
		queryFn: () => apiRequest(path),
		retry: false,
		refetchOnWindowFocus: false
	});
	const action = useMutation({
		mutationFn: (body) => apiRequest(path + "/status", {
			method: "PATCH",
			body
		}),
		onSuccess: async (result) => {
			saved("Saved · " + result.status + (result.notified ? "" : " · Driver notification could not be saved."));
			await cache.invalidateQueries({ queryKey: ["complaints"] });
		}
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading details…" });
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		onClick: () => void refetch(),
		children: [error.message, " · Retry"]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 space-y-4 rounded-xl bg-muted p-4 break-words",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "font-semibold",
				children: ["Complaint details · ", data.status]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-wrap",
				children: data.description
			}),
			data.resolution && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "whitespace-pre-wrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.status === "In Progress" ? "Previous resolution" : "Resolution" }),
					" ",
					"· ",
					data.resolution
				]
			}),
			history && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: history,
				children: "Driver history"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Status history"
			}),
			!data.history.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No earlier updates recorded." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-3 border-l pl-4",
				children: data.history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: h.status }),
					" · ",
					date(h.at),
					" · ",
					h.by,
					h.remarks && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-wrap",
						children: h.remarks
					})
				] }, i))
			}),
			manage && data.next.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					const values = new FormData(e.currentTarget);
					action.mutate({
						version: data.version,
						status: String(values.get("status")),
						remarks: String(values.get("remarks") ?? "")
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["Next status", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: field,
							name: "status",
							required: true,
							defaultValue: "",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								disabled: true,
								children: "Select status"
							}), data.next.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: [
							"Remarks",
							" ",
							data.status === "In Progress" ? "(required for resolution)" : "(optional)",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: field,
								name: "remarks",
								maxLength: 2e3,
								required: data.status === "In Progress"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: action.isPending,
						type: "submit",
						children: "Save status"
					}),
					action.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "alert",
						children: [
							action.error.message,
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => {
									action.reset();
									refetch();
								},
								children: "Refresh complaint"
							})
						]
					})
				]
			}, data.version)
		]
	});
}
//#endregion
export { Complaints as t };
