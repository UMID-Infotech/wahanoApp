import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as Pencil, E as Plus, at as Ellipsis, b as SlidersHorizontal, ht as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Label } from "./label-SbPlZxIo.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as SheetHeader, i as SheetFooter, n as SheetContent, o as SheetTitle, r as SheetDescription, s as SheetTrigger, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { n as DropdownMenuContent, o as DropdownMenuTrigger, r as DropdownMenuItem, t as DropdownMenu } from "./dropdown-menu-CyD5Uj2I.mjs";
import { n as getCitiesForState, t as INDIA_STATES } from "./indiaStatesCities-BofnJcDX.mjs";
import { o as updateAgentStatus, r as getAgents } from "./agentService-CSd7kEFa.mjs";
import { n as ConfirmAction, r as PagedList, t as AdminSearch } from "./AdminControls-CKzgtu2f.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PartnerDirectory-DYLsPRkT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NO_FILTERS = {
	status: "all",
	state: "",
	city: ""
};
var STATUS_FILTER_OPTIONS = [
	{
		value: "all",
		label: "All statuses"
	},
	{
		value: "active",
		label: "Active"
	},
	{
		value: "inactive",
		label: "Inactive"
	}
];
var STATUS_BADGE_CLASS = {
	active: "border-success-300 bg-success-50 text-success-800",
	inactive: "border-danger-300 bg-danger-50 text-danger-800",
	pending: "border-warning-300 bg-warning-50 text-warning-800",
	suspended: "border-danger-300 bg-danger-50 text-danger-800"
};
var selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
var formatRupees = (amount) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
function PartnerDirectory({ role }) {
	const [query, setQuery] = (0, import_react.useState)("");
	const [all, setAll] = (0, import_react.useState)(false);
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [changing, setChanging] = (0, import_react.useState)(null);
	const franchise = role === "off_role_agent";
	const noun = franchise ? "franchise" : "agent";
	const title = franchise ? "Franchises" : "Agents";
	const next = changing?.status === "active" ? "Deactivate" : "Activate";
	const [agents, setAgents] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [filters, setFilters] = (0, import_react.useState)(NO_FILTERS);
	const [isFilterOpen, setIsFilterOpen] = (0, import_react.useState)(false);
	const [savingId, setSavingId] = (0, import_react.useState)(null);
	const loadAgents = (0, import_react.useCallback)(async () => {
		try {
			setAgents(await getAgents());
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load agents.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadAgents();
	}, [loadAgents]);
	const cityOptions = (0, import_react.useMemo)(() => getCitiesForState(filters.state), [filters.state]);
	const activeFilterCount = [
		filters.status !== "all",
		filters.state !== "",
		filters.city !== ""
	].filter(Boolean).length;
	const visibleAgents = agents.filter((agent) => {
		if (filters.status === "active" && agent.status !== "active") return false;
		if (filters.status === "inactive" && agent.status === "active") return false;
		if (!all && agent.role !== role) return false;
		if (![
			agent.name,
			agent.email,
			agent.phone,
			agent.coupon?.code,
			agent.city,
			agent.state,
			agent.message
		].join(" ").toLowerCase().includes(query.trim().toLowerCase())) return false;
		if (filters.state && agent.state !== filters.state) return false;
		if (filters.city && agent.city !== filters.city) return false;
		return true;
	});
	const updateFilter = (key, value) => {
		setFilters((current) => ({
			...current,
			[key]: value,
			...key === "state" ? { city: "" } : {}
		}));
	};
	const handleStatusChange = async (agent, status) => {
		if (savingId || agent.status === status) return;
		setSavingId(agent._id);
		setError("");
		try {
			const updated = await updateAgentStatus(agent._id, status);
			setAgents((current) => current.map((item) => item._id === updated._id ? updated : item));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update status.");
		} finally {
			setSavingId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: all ? "All partners" : title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-copy-500",
					children: all ? "Internal team members and external sales partners" : franchise ? "External sales partners" : "Internal sales team"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/agents/new",
						search: { partner: role },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}),
							"Add ",
							noun
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [["on_role_agent", "off_role_agent"].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: !all && r === role ? "default" : "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: r === "on_role_agent" ? "/admin/agents" : "/admin/franchises",
						onClick: () => setAll(false),
						children: [
							r === "on_role_agent" ? "Agents" : "Franchises",
							" ",
							!isLoading && agents.filter((a) => a.role === r).length
						]
					})
				}, r)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: all ? "default" : "outline",
					onClick: () => setAll(true),
					children: ["All ", !isLoading && agents.length]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "gap-3 p-4 sm:p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
							value: query,
							onChange: setQuery,
							placeholder: "Search name, phone or coupon"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
							open: isFilterOpen,
							onOpenChange: setIsFilterOpen,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {}),
										"Filter",
										activeFilterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground",
											children: activeFilterCount
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
								className: "flex w-full flex-col sm:max-w-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Filter partners" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Choose one or more filters. All selected filters apply together." })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 space-y-5 overflow-y-auto py-6",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: "filter-status",
													children: "Status"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													id: "filter-status",
													value: filters.status,
													onChange: (e) => updateFilter("status", e.target.value),
													className: selectClass,
													children: STATUS_FILTER_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: option.value,
														children: option.label
													}, option.value))
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: "filter-state",
													children: "State"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "filter-state",
													value: filters.state,
													onChange: (e) => updateFilter("state", e.target.value),
													className: selectClass,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "All states"
													}), INDIA_STATES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: item,
														children: item
													}, item))]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													htmlFor: "filter-city",
													children: "City"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													id: "filter-city",
													value: filters.city,
													onChange: (e) => updateFilter("city", e.target.value),
													disabled: !filters.state,
													className: selectClass,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: filters.state ? "All cities" : "Select a state first"
													}), cityOptions.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: item,
														children: item
													}, item))]
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetFooter, {
										className: "gap-2 sm:space-x-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "outline",
											disabled: activeFilterCount === 0,
											onClick: () => setFilters(NO_FILTERS),
											children: "Clear all"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											onClick: () => setIsFilterOpen(false),
											children: [
												"Show ",
												visibleAgents.length,
												" ",
												visibleAgents.length === 1 ? "result" : "results"
											]
										})]
									})
								]
							})]
						})]
					}),
					" ",
					activeFilterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "Filters:"
							}),
							filters.status !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								className: "capitalize",
								children: filters.status
							}),
							filters.state && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: filters.state
							}),
							filters.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "secondary",
								children: filters.city
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "link",
								size: "sm",
								className: "h-auto p-0",
								onClick: () => setFilters(NO_FILTERS),
								children: "Clear all"
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "px-4 pb-4 sm:px-5",
				children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: [
						0,
						1,
						2,
						3
					].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					rows: visibleAgents,
					empty: "No partners found. Try another search or clear your filters.",
					children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden grid-cols-[2fr_1.15fr_1fr_1fr_7rem_3rem] gap-3 rounded-lg bg-copy-50 px-3 py-3 text-xs font-semibold text-copy-600 xl:grid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Partner" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Contact" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Location" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Coupon" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Status" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Actions"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "divide-y",
						children: items.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 py-4 text-sm sm:grid-cols-[1.8fr_1fr_auto_auto] xl:grid-cols-[2fr_1.15fr_1fr_1fr_7rem_3rem] xl:px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-start-1 row-start-1 min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											className: "max-w-full truncate text-left font-semibold hover:text-primary hover:underline",
											onClick: () => setDetail(a),
											children: a.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 text-xs text-copy-500",
											children: a.role === "on_role_agent" ? "Agent" : "Franchise"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
											href: "mailto:" + a.email,
											className: "block truncate text-xs text-copy-500 hover:underline",
											children: a.email
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 sm:col-start-2 sm:row-start-1",
									children: [a.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										className: "text-xs hover:underline",
										href: "tel:+91" + a.phone,
										children: ["+91 ", a.phone]
									}) : "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs text-copy-500 xl:hidden",
										children: [a.city, a.state].filter(Boolean).join(", ")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "hidden min-w-0 xl:col-start-3 xl:row-start-1 xl:block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate",
										children: a.city || "—"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs text-copy-500",
										children: a.state
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 truncate text-xs font-semibold sm:col-span-2 sm:col-start-1 xl:col-span-1 xl:col-start-4 xl:row-start-1",
									children: [a.coupon?.code ?? "—", a.coupon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-normal text-copy-500",
										children: [
											formatRupees(a.coupon.discountAmount),
											" off",
											" ",
											a.coupon.status === "inactive" ? "· inactive" : ""
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "switch",
									"aria-checked": a.status === "active",
									"aria-label": "Active status for " + a.name,
									disabled: savingId !== null,
									onClick: () => setChanging(a),
									className: "col-start-2 row-start-2 flex items-center gap-1.5 py-2 sm:col-start-3 sm:row-start-1 xl:col-start-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-5 w-8 shrink-0 items-center rounded-full p-0.5 " + (a.status === "active" ? "justify-end bg-primary" : "bg-copy-400"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-4 rounded-full bg-paper" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs capitalize",
										children: savingId === a._id ? "Saving…" : a.status
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "col-start-2 row-start-1 justify-self-end sm:col-start-4 xl:col-start-6",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											variant: "ghost",
											size: "icon",
											"aria-label": "Actions for " + a.name,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {})
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
										align: "end",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
											onSelect: () => setDetail(a),
											children: "View details"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
											asChild: true,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/admin/agents/$id/edit",
												params: { id: a._id },
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
											})
										})]
									})] })
								})
							]
						}, a._id))
					})] })
				}, JSON.stringify([
					query,
					filters,
					all,
					role
				]))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: !!detail,
				onOpenChange: (open) => {
					if (!open) setDetail(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
					className: "w-full overflow-y-auto sm:max-w-md",
					children: detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: detail.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: detail.role === "on_role_agent" ? "Agent" : "Franchise" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							className: "mt-4 capitalize " + STATUS_BADGE_CLASS[detail.status],
							children: detail.status
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "my-6 divide-y text-sm",
							children: [
								["Registered", formatDate(detail.createdAt)],
								["Email", detail.email],
								["Contact", detail.phone],
								["Location", [detail.city, detail.state].filter(Boolean).join(", ")],
								["Coupon", detail.coupon?.code],
								["Discount", detail.coupon && formatRupees(detail.coupon.discountAmount)],
								["Message", detail.message]
							].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-xs text-copy-500",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 break-words",
									children: value || "—"
								})]
							}, label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/admin/agents/$id/edit",
								params: { id: detail._id },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit details"]
							})
						})
					] })
				})
			}),
			changing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
				title: next + " " + changing.name + "?",
				description: changing.status === "active" ? "This partner will no longer be able to sign in." : "This partner will be able to sign in.",
				action: next,
				close: () => setChanging(null),
				confirm: () => void handleStatusChange(changing, changing.status === "active" ? "inactive" : "active")
			})
		]
	});
}
//#endregion
export { PartnerDirectory as t };
