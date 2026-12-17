import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { H as MapPin, k as QrCode, wt as CircleCheck } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as DriverLayout } from "./DriverLayout-rBOtBc8-.mjs";
import { t as QRCodeSVG } from "../_libs/qrcode.react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rides-GHmwV-EH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/driver/rides";
var date = (s) => new Date(s).toLocaleString("en-IN", {
	timeZone: "Asia/Kolkata",
	dateStyle: "medium",
	timeStyle: "short"
});
function locate() {
	return new Promise((resolve, reject) => {
		if (!navigator.geolocation) {
			reject(/* @__PURE__ */ new Error("Use a secure browser with location access."));
			return;
		}
		navigator.geolocation.getCurrentPosition(({ coords }) => {
			const { latitude: lat, longitude: lng } = coords;
			resolve({
				lat,
				lng,
				address: lat.toFixed(5) + ", " + lng.toFixed(5)
			});
		}, () => reject(/* @__PURE__ */ new Error("Location unavailable. Allow precise location and try again.")), {
			enableHighAccuracy: true,
			maximumAge: 0,
			timeout: 15e3
		});
	});
}
function Rides() {
	const { user } = useAuth();
	const [page, go] = (0, import_react.useState)(1), [busy, lock] = (0, import_react.useState)(false), [message, tell] = (0, import_react.useState)(""), [qr, show] = (0, import_react.useState)();
	const { data, refetch, error } = useQuery({
		queryKey: [
			"my-rides",
			user?.id,
			page
		],
		queryFn: () => apiRequest("/api/driver/rides?page=" + page),
		refetchInterval: qr ? 4e3 : 15e3,
		retry: false
	});
	const current = data?.rides.find((r) => r.status === "ongoing");
	async function run(action, rideId = "") {
		lock(true);
		tell("");
		show(void 0);
		try {
			const path = action === "start" ? "" : "/" + encodeURIComponent(rideId) + (action === "end" ? "/end" : "/feedback-link");
			const result = await apiRequest(base + path, {
				method: "POST",
				body: action === "qr" ? {} : await locate()
			});
			if (result.feedbackToken) show({
				rideId,
				url: window.location.origin + "/ride-feedback#" + result.feedbackToken
			});
		} catch (e) {
			tell(e instanceof Error ? e.message : "Please try again.");
		} finally {
			await refetch();
			lock(false);
		}
	}
	function change(n) {
		show(void 0);
		go(n);
		tell("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-4xl space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-brand-800 p-6 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "My rides"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm",
					children: "Location is captured at the start and end of each ride."
				})] }), page === 1 && data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "secondary",
					disabled: busy,
					onClick: () => void run(current ? "end" : "start", current?.rideId),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {}), current ? "End ride" : "Start ride"]
				})]
			}),
			busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Updating ride…"
			}),
			(message || error) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				children: [
					message || error?.message,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void refetch(),
						children: "Refresh"
					})
				]
			}),
			!data && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading rides…" }),
			data && !data.count && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No rides yet. Start a ride when your passenger is ready." }),
			data?.rides.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "space-y-3 rounded-2xl border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-semibold",
							children: [date(r.startedAt), " IST"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex items-center gap-2 text-sm font-medium text-brand-700",
							children: r.submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }), "Review submitted"] }) : r.status === "ongoing" ? "In progress" : "Pending feedback"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-all text-xs text-muted-foreground",
						children: ["Ride ID · ", r.rideId]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							r.start.address,
							" ",
							r.end && " → " + r.end.address
						]
					}),
					r.endedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Ended ",
							date(r.endedAt),
							" IST ·",
							" ",
							Math.floor((r.durationSeconds ?? 0) / 60),
							" min",
							" ",
							(r.durationSeconds ?? 0) % 60,
							" sec"
						]
					}),
					r.ratings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-muted p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm capitalize",
							children: Object.entries(r.ratings).map(([label, value]) => label + " " + value + " ★").join(" · ")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "break-words",
							children: r.comment
						})]
					}),
					r.status === "completed" && !r.submitted && (qr?.rideId === r.rideId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid justify-items-center gap-3 rounded-xl bg-muted p-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: "Scan to rate this ride"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QRCodeSVG, {
								value: qr.url,
								size: 248,
								level: "M",
								marginSize: 4,
								title: "Ride feedback QR code",
								className: "h-auto max-w-full"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: "One response per ride. Share only with this passenger."
							}),
							(location.hostname === "localhost" || location.hostname === "127.0.0.1") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs",
								children: "Local preview works on this device only."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: qr.url,
										target: "_blank",
										rel: "noreferrer",
										children: "Open feedback link"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									onClick: () => show(void 0),
									children: "Close"
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: busy,
						variant: "outline",
						onClick: () => void run("qr", r.rideId),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, {}), "Show QR"]
					}))
				]
			}, r.rideId)),
			data && data.count > 25 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy || page === 1,
					onClick: () => change(page - 1),
					children: "Previous"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy || page * 25 >= data.count,
					onClick: () => change(page + 1),
					children: "Next"
				})]
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rides, {}) });
//#endregion
export { SplitComponent as component };
