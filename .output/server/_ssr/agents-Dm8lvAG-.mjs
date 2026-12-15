import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { T as Plus, b as SlidersHorizontal, k as Pencil, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BvybDGJw.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { r as ROLE_LABELS } from "./auth-Dj8-dzaH.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as SheetHeader, i as SheetFooter, n as SheetContent, o as SheetTitle, r as SheetDescription, s as SheetTrigger, t as Sheet } from "./sheet-DScuxeTE.mjs";
import { n as getCitiesForState, t as INDIA_STATES } from "./indiaStatesCities-BofnJcDX.mjs";
import { o as updateAgentStatus, r as getAgents } from "./agentService-CSd7kEFa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agents-Dm8lvAG-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NO_FILTERS = {
	status: "all",
	role: "all",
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
var ROLE_FILTER_OPTIONS = [
	{
		value: "all",
		label: "All roles"
	},
	{
		value: "on_role_agent",
		label: "On-role"
	},
	{
		value: "off_role_agent",
		label: "Off-role"
	}
];
var STATUS_OPTIONS = [{
	value: "active",
	label: "Active"
}, {
	value: "inactive",
	label: "Inactive"
}];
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
function AdminAgentsPage() {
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
		filters.role !== "all",
		filters.state !== "",
		filters.city !== ""
	].filter(Boolean).length;
	const visibleAgents = agents.filter((agent) => {
		if (filters.status === "active" && agent.status !== "active") return false;
		if (filters.status === "inactive" && agent.status === "active") return false;
		if (filters.role !== "all" && agent.role !== filters.role) return false;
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Agents"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "All on-role and off-role agents. New registrations from the Wahano Safar Suraksha page start as inactive — set them to active once approved."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-row flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						activeFilterCount > 0 ? "Filtered agents" : "All agents",
						" ",
						!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-normal text-muted-foreground",
							children: [
								"(",
								activeFilterCount > 0 ? `${visibleAgents.length} of ${agents.length}` : agents.length,
								")"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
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
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Filter agents" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Choose one or more filters. Agents must match all of them." })] }),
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
													htmlFor: "filter-role",
													children: "Role"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
													id: "filter-role",
													value: filters.role,
													onChange: (e) => updateFilter("role", e.target.value),
													className: selectClass,
													children: ROLE_FILTER_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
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
												visibleAgents.length === 1 ? "agent" : "agents"
											]
										})]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/admin/agents/new",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add agent"]
							})
						})]
					})]
				}), activeFilterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
						filters.role !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: ROLE_LABELS[filters.role]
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
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : visibleAgents.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: agents.length === 0 ? "No agents yet. Click “Add agent” to create one." : "No agents match these filters."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-12",
					children: "#"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Registered" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact number" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "State" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "City" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Coupon" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Message" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-64 text-right",
					children: "Action"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: visibleAgents.map((agent, index) => {
				const isSaving = savingId === agent._id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-muted-foreground",
						children: index + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap text-sm text-muted-foreground",
						children: formatDate(agent.createdAt)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "min-w-36 font-medium",
						children: agent.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `mailto:${agent.email}`,
						className: "text-sm underline-offset-4 hover:underline",
						children: agent.email
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: agent.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: `tel:+91${agent.phone}`,
							className: "text-sm underline-offset-4 hover:underline",
							children: ["+91 ", agent.phone]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "—"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: ROLE_LABELS[agent.role]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: agent.state || "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: agent.city || "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "whitespace-nowrap",
						children: agent.coupon ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "leading-tight",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono font-semibold",
								children: agent.coupon.code
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-xs text-muted-foreground",
								children: [
									formatRupees(agent.coupon.discountAmount),
									" ",
									"discount",
									agent.coupon.status === "inactive" ? " · inactive" : ""
								]
							})]
						}) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "min-w-56 max-w-xs text-muted-foreground",
						children: agent.message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-2",
							title: agent.message,
							children: agent.message
						}) : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: `capitalize ${STATUS_BADGE_CLASS[agent.status]}`,
						children: agent.status
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "inline-flex gap-1",
								role: "group",
								"aria-label": `Update status for ${agent.name}`,
								children: STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "sm",
									variant: agent.status === option.value ? "default" : "outline",
									"aria-pressed": agent.status === option.value,
									disabled: isSaving || savingId !== null,
									onClick: () => void handleStatusChange(agent, option.value),
									children: option.label
								}, option.value))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/admin/agents/$id/edit",
									params: { id: agent._id },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
								})
							})]
						})
					})
				] }, agent._id);
			}) })] }) })] })
		]
	});
}
//#endregion
export { AdminAgentsPage as component };
