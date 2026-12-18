import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as ShieldCheck, I as Pencil, St as ClipboardList, at as History, h as Trash2, s as Users } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { r as ROLE_LABELS, t as ROLES } from "./auth-BUnA4EVc.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-BV1RdD2G.mjs";
import { t as dayIST } from "./period-BiGaIXGv.mjs";
import { n as ConfirmAction, r as PagedList, t as AdminSearch } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
import { r as getUsers, t as deleteUser } from "./userService-BTuxYDYL.mjs";
import { t as UserForm } from "./UserForm-DJq0wDEE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/users-C8kKtZuc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function displayChange(key, value) {
	if (key === "role" && value === ROLES.OFF_ROLE_AGENT) return ROLE_LABELS.off_role_agent;
	return JSON.stringify(value) ?? "—";
}
function Dates({ from, to, setFrom, setTo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: ["From", "To"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex items-center gap-2 text-xs text-copy-600",
		children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: select + " min-w-0",
			type: "date",
			value: k === "From" ? from : to,
			min: k === "To" ? from : void 0,
			max: k === "From" ? to : void 0,
			onChange: (e) => {
				if (e.target.validity.valid) (k === "From" ? setFrom : setTo)(e.target.value);
			}
		})]
	}, k)) });
}
function Numbers() {
	const [rows, setRows] = (0, import_react.useState)([]), [phone, setPhone] = (0, import_react.useState)(""), [reason, setReason] = (0, import_react.useState)(""), [mode, setMode] = (0, import_react.useState)("blacklist"), [q, setQ] = (0, import_react.useState)(""), [error, setError] = (0, import_react.useState)(""), [saving, setSaving] = (0, import_react.useState)(false), [confirm, setConfirm] = (0, import_react.useState)(false), [filter, setFilter] = (0, import_react.useState)("");
	const load = async () => setRows((await apiRequest("/api/admin/access/numbers")).rows);
	(0, import_react.useEffect)(() => {
		load().catch((e) => setError(e.message));
	}, []);
	async function save() {
		setSaving(true);
		setError("");
		try {
			await apiRequest("/api/admin/access/numbers", {
				method: "PUT",
				body: {
					phone,
					reason,
					blocked: mode === "blacklist"
				}
			});
			setPhone("");
			setReason("");
			await load();
		} catch (e) {
			setError(e.message);
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-copy-600",
				children: "Blacklisting prevents login and registration, and ends existing sessions. Whitelisting removes the number restriction. Account blocks still apply."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap items-end gap-3 rounded-xl bg-brand-50 p-4 text-sm",
				onSubmit: (e) => {
					e.preventDefault();
					setConfirm(true);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["Mobile number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "tel",
							maxLength: 20,
							placeholder: "+91 98765 43210",
							required: true,
							value: phone,
							onChange: (e) => setPhone(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1",
						children: ["List", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: select,
							value: mode,
							onChange: (e) => setMode(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "blacklist",
								children: "Blacklist"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "whitelist",
								children: "Whitelist"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid min-w-40 flex-1 gap-1",
						children: ["Reason", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: true,
							maxLength: 200,
							value: reason,
							onChange: (e) => setReason(e.target.value),
							placeholder: "Reason for change"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: saving || !reason.trim(),
						children: "Save rule"
					})
				]
			}),
			confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
				title: mode === "blacklist" ? "Blacklist this number?" : "Whitelist this number?",
				description: phone + " · " + reason,
				action: "Confirm",
				close: () => setConfirm(false),
				confirm: () => {
					setConfirm(false);
					save();
				}
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-danger-700",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
					value: q,
					onChange: setQ,
					placeholder: "Search number or reason"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Filter list",
					className: select,
					value: filter,
					onChange: (e) => setFilter(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Both lists"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "blacklist",
							children: "Blacklist"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "whitelist",
							children: "Whitelist"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows: rows.filter((r) => (!filter || filter === (r.blocked ? "blacklist" : "whitelist")) && (r.phone + " " + r.reason).toLowerCase().includes(q.trim().toLowerCase())),
				empty: "No matching mobile rules.",
				children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y",
					children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3 py-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["+91 ", r.phone] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-copy-500",
								children: [stamp(r.updatedAt), " IST"]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: r.blocked ? "text-danger-700" : "text-success-800",
								children: r.blocked ? "Blacklisted" : "Whitelisted"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "min-w-32 flex-1 break-all",
								children: r.reason
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => {
									setPhone(r.phone);
									setMode(r.blocked ? "whitelist" : "blacklist");
									setReason("");
									document.querySelector("input[type=\"tel\"]")?.focus();
								},
								children: "Change list"
							})
						]
					}, r.phone))
				})
			}, q + filter)
		]
	});
}
function History$1({ login }) {
	const [q, setQ] = (0, import_react.useState)(""), [from, setFrom] = (0, import_react.useState)(""), [to, setTo] = (0, import_react.useState)(""), [filter, setFilter] = (0, import_react.useState)(""), [page, setPage] = (0, import_react.useState)(1), [error, setError] = (0, import_react.useState)(""), [data, setData] = (0, import_react.useState)();
	const params = new URLSearchParams({
		kind: login ? "login" : "activity",
		q,
		filter,
		from,
		to,
		page: String(page)
	}).toString();
	(0, import_react.useEffect)(() => {
		let alive = true;
		const timer = setTimeout(() => {
			apiRequest("/api/admin/access/history?" + params).then((d) => {
				if (alive) {
					setData(d);
					setError("");
				}
			}).catch((e) => {
				if (alive) setError(e.message);
			});
		}, 180);
		return () => {
			alive = false;
			clearTimeout(timer);
		};
	}, [params]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
				value: q,
				onChange: (s) => {
					setQ(s);
					setPage(1);
				},
				placeholder: login ? "Search user, IP, device or browser" : "Search admin, module or record ID"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: select,
					"aria-label": "Event filter",
					value: filter,
					onChange: (e) => {
						setFilter(e.target.value);
						setPage(1);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "All events"
					}), (login ? [
						"success",
						"failed",
						"blocked",
						"logout"
					] : [
						"block",
						"unblock",
						"blacklist",
						"whitelist",
						"create",
						"retry",
						"update",
						"delete",
						"status",
						"follow-up",
						"follow-ups",
						"document"
					]).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: x,
						children: x.toUpperCase()
					}, x))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dates, {
					from,
					to,
					setFrom: (v) => {
						setFrom(v);
						setPage(1);
					},
					setTo: (v) => {
						setTo(v);
						setPage(1);
					}
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: error
			}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading history…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "divide-y border-y",
				children: [!data.rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-copy-500",
					children: "No matching events."
				}), data.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 py-4 text-sm md:grid-cols-[1fr_1fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "break-all",
							children: r.identity || r.actor || r.user || "Unknown"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-copy-500",
							children: [stamp(r.at), " IST"]
						})]
					}), login ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: ["failed", "blocked"].includes(r.result) ? "text-danger-700 capitalize" : "text-primary capitalize",
							children: r.result
						}),
						" ",
						"· ",
						r.method || "web",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs",
							children: r.ip
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						r.device || "—",
						" · ",
						r.browser || "—"
					] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
						className: "capitalize",
						children: [
							r.module,
							" · ",
							r.action
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "break-all text-xs",
						children: r.target
					})] }), (r.before || r.after) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer text-primary",
							children: "View changes"
						}), Array.from(/* @__PURE__ */ new Set([...Object.keys(r.before ?? {}), ...Object.keys(r.after ?? {})])).filter((k) => JSON.stringify(r.before?.[k]) !== JSON.stringify(r.after?.[k])).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 break-words text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: k }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								displayChange(k, r.before?.[k]),
								" →",
								" ",
								displayChange(k, r.after?.[k])
							]
						}, k))]
					})] })]
				}, r._id))]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "flex flex-wrap items-center justify-between gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					data.total,
					" events · Page ",
					page
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						disabled: page === 1,
						onClick: () => setPage(page - 1),
						children: "Previous"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						disabled: page * 20 >= data.total,
						onClick: () => setPage(page + 1),
						children: "Next"
					})]
				})]
			})] })
		]
	});
}
var tabs = [
	["Accounts", Users],
	["Mobile access", ShieldCheck],
	["Login history", History],
	["Admin activity", ClipboardList]
];
var roles = {
	admin: "Admin",
	sub_admin: "Sub-Admin",
	on_role_agent: "Agent",
	off_role_agent: ROLE_LABELS.off_role_agent,
	driver: "Driver"
};
function UsersPage() {
	const [tab, setTab] = (0, import_react.useState)(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Users & access"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: tabs.map(([name, Icon], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					"aria-pressed": tab === i,
					variant: tab === i ? "default" : "outline",
					onClick: () => setTab(i),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), name]
				}, name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "rounded-2xl border bg-surface p-4 shadow-sm sm:p-6",
				children: tab === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accounts, {}) : tab === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Numbers, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History$1, { login: tab === 2 }, tab)
			})
		]
	});
}
function Accounts() {
	const { user } = useAuth();
	const [rows, setRows] = (0, import_react.useState)(), [q, setQ] = (0, import_react.useState)(""), [role, setRole] = (0, import_react.useState)(""), [status, setStatus] = (0, import_react.useState)(""), [from, setFrom] = (0, import_react.useState)(""), [to, setTo] = (0, import_react.useState)(""), [error, setError] = (0, import_react.useState)(""), [detail, setDetail] = (0, import_react.useState)(), [remove, setRemove] = (0, import_react.useState)(), [reason, setReason] = (0, import_react.useState)(""), [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		getUsers().then(setRows).catch((e) => setError(e.message));
	}, []);
	const [creating, create] = (0, import_react.useState)(false);
	if (creating) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-bold",
			children: "Create sub-admin"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserForm, {
			creating: true,
			onCancel: () => create(false),
			initialUser: {
				_id: "",
				name: "",
				email: "",
				phone: "",
				status: "active",
				role: "sub_admin",
				createdAt: "",
				updatedAt: "",
				lastLogin: null
			},
			onSubmit: async (body) => {
				const { user } = await apiRequest("/api/admin/sub-admins", {
					method: "POST",
					body
				});
				setRows((old) => [user, ...old ?? []]);
				setQ("");
				setRole("sub_admin");
				setStatus("");
				setFrom("");
				setTo("");
				create(false);
			}
		})]
	});
	const match = q.trim().toLowerCase();
	const filtered = (rows ?? []).filter((r) => (!role || r.role === role) && (!status || (r.blockedAt ? "blocked" : r.status) === status) && (!from || dayIST(r.createdAt) >= from) && (!to || dayIST(r.createdAt) <= to) && (!match || [
		r.name,
		r.email,
		r.phone
	].some((v) => v.toLowerCase().includes(match)) || /^[+\d ()-]+$/.test(match) && !!match.match(/\d/) && ("91" + r.phone).includes(match.replace(/\D/g, ""))));
	async function change(r, deleting = false) {
		setBusy(true);
		setError("");
		try {
			if (deleting) await deleteUser(r._id);
			else await apiRequest("/api/admin/access/users/" + r._id, {
				method: "PATCH",
				body: {
					blocked: !r.blockedAt,
					reason
				}
			});
			setDetail(void 0);
			setRows(await getUsers());
		} catch (e) {
			setError(e.message);
		} finally {
			setBusy(false);
		}
	}
	function open(r) {
		setDetail(r);
		setReason("");
		setError("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-bold",
						children: ["Accounts ", rows && "(" + filtered.length + " of " + rows.length + ")"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => create(true),
						disabled: !rows,
						children: "Create sub-admin"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
						value: q,
						onChange: setQ,
						placeholder: "Search name, email or mobile"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: select,
						"aria-label": "Role",
						value: role,
						onChange: (e) => setRole(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All roles"
						}), Object.entries(roles).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: k,
							children: v
						}, k))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: select,
						"aria-label": "Account status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All statuses"
						}), [
							"active",
							"blocked",
							"inactive",
							"pending",
							"suspended"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s,
							children: s[0]?.toUpperCase() + s.slice(1)
						}, s))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dates, {
						from,
						to,
						setFrom,
						setTo
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => {
							setQ("");
							setRole("");
							setStatus("");
							setFrom("");
							setTo("");
						},
						children: "Reset"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-copy-500",
				children: "Dates filter registrations in IST. Select a name to view the profile."
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-danger-700",
				children: error
			}),
			!rows ? !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading accounts…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows: filtered,
				empty: "No matching accounts.",
				children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y border-t",
					children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid items-center gap-3 py-4 text-sm md:grid-cols-[minmax(0,1.4fr)_1fr_auto]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										className: "text-left font-semibold break-all text-primary hover:underline",
										onClick: () => open(r),
										children: [r.name, user?.id === r._id ? " (you)" : ""]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "break-all text-xs text-copy-600",
										children: r.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-copy-600",
										children: r.phone
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: roles[r.role] }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: r.blockedAt ? "text-danger-700" : "text-copy-600",
									children: ["· ", r.blockedAt ? "Blocked" : r.status]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-copy-500",
									children: ["Joined ", stamp(r.createdAt)]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "sm",
										onClick: () => open(r),
										children: user?.id === r._id ? "Profile" : r.blockedAt ? "Unblock" : "Block"
									}),
									!r.blockedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										variant: "outline",
										size: "sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											"aria-label": "Edit " + r.name,
											to: "/admin/users/$id/edit",
											params: { id: r._id },
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
										})
									}),
									r.role !== "on_role_agent" && r.role !== "off_role_agent" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "sm",
										className: "text-danger-700",
										disabled: busy || user?.id === r._id,
										"aria-label": "Delete " + r.name,
										onClick: () => setRemove(r),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
									})
								]
							})
						]
					}, r._id))
				})
			}, JSON.stringify([
				q,
				status,
				role,
				from,
				to
			])),
			remove && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
				title: "Delete " + remove.name + "?",
				description: "This permanently removes the account. This action cannot be undone.",
				action: "Delete",
				close: () => setRemove(void 0),
				confirm: () => {
					change(remove, true);
					setRemove(void 0);
				}
			}),
			detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: true,
				onOpenChange: (v) => {
					if (!v) setDetail(void 0);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					className: "overflow-y-auto p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
							className: "px-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: detail.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: [
								roles[detail.role],
								" ·",
								" ",
								detail.blockedAt ? "Blocked" : detail.status
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "space-y-3 text-sm",
							children: Object.entries({
								Email: detail.email,
								Mobile: detail.phone || "—",
								Registered: stamp(detail.createdAt),
								"Last login": stamp(detail.lastLogin),
								Updated: stamp(detail.updatedAt),
								...detail.blockedAt ? {
									"Blocked on": stamp(detail.blockedAt),
									Reason: detail.blockReason
								} : {}
							}).map(([key, val]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-xs text-copy-500",
								children: key
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "break-all",
								children: val
							})] }, key))
						}),
						user?.id !== detail._id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 space-y-3 border-t pt-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm",
									children: detail.blockedAt ? "Restore the previous account status. Mobile restrictions still apply." : "Blocking signs this user out of all sessions."
								}),
								!detail.blockedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									placeholder: "Reason for blocking",
									maxLength: 200,
									value: reason,
									onChange: (e) => setReason(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: detail.blockedAt ? "default" : "destructive",
									disabled: busy || !detail.blockedAt && !reason.trim(),
									onClick: () => void change(detail),
									children: detail.blockedAt ? "Unblock account" : "Block account"
								})
							]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-danger-700",
							children: error
						})
					]
				})
			})
		]
	});
}
//#endregion
export { UsersPage as component };
