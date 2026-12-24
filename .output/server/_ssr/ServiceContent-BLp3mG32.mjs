import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { a as SafarSurakshaFooter, o as ServiceOffers, s as useCatalogue } from "./SafarSurakshaFooter-BwjIQu2z.mjs";
import { t as SafarSurakshaHeader } from "./SafarSurakshaHeader-DOt3YN0l.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ServiceContent-BLp3mG32.js
var import_jsx_runtime = require_jsx_runtime();
function useWebsite() {
	return useQuery({
		queryKey: ["website-content"],
		queryFn: () => apiRequest("/api/website"),
		refetchInterval: 6e4,
		refetchOnMount: "always"
	});
}
function Promotions({ serviceId }) {
	const { data } = useWebsite();
	const { getText } = useSafarSurakshaText();
	return data?.banners.map((b) => {
		if (serviceId ? b.service !== serviceId || b.placement !== "service" : b.placement === "service") return null;
		const service = data.services.find((s) => s._id === b.service);
		if (!service) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
			className: "mx-auto my-5 max-w-6xl px-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-2xl border border-brand-100 bg-paper shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [b.mobileImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
					media: "(max-width: 640px)",
					srcSet: b.mobileImage
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "max-h-96 w-full bg-brand-50 object-contain",
					src: b.image,
					alt: b.title
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold text-ink",
						children: b.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: b.link || "/services/" + service.slug,
						className: "rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-paper hover:bg-brand-hover",
						children: [
							b.cta || getText({
								en: "View details",
								hi: "विवरण देखें",
								hinglish: "Details dekhein"
							}),
							" ",
							"→"
						]
					})]
				})]
			})
		}, b._id);
	}) ?? null;
}
function ServiceCopy({ slug, checkout = false }) {
	const { data } = useWebsite();
	const { getText, language } = useSafarSurakshaText();
	const service = data?.services.find((s) => slug ? s.slug === slug : s.code === "SAFAR_SURAKSHA");
	if (!service || !data) return null;
	const all = data.content.filter((c) => c.service === service._id);
	const copy = all.find((c) => c.locale === language), fallback = all.find((c) => c.locale === "en") ?? all[0];
	const blocks = [
		[getText({
			en: "Features",
			hi: "विशेषताएँ",
			hinglish: "Features"
		}), checkout ? null : copy?.features?.length ? copy.features : fallback?.features],
		[getText({
			en: "Benefits",
			hi: "लाभ",
			hinglish: "Benefits"
		}), checkout ? null : copy?.benefits?.length ? copy.benefits : fallback?.benefits],
		[getText({
			en: "Instructions",
			hi: "निर्देश",
			hinglish: "Instructions"
		}), copy?.instructions || fallback?.instructions],
		[getText({
			en: "Terms & conditions",
			hi: "नियम और शर्तें",
			hinglish: "Terms & conditions"
		}), copy?.terms || fallback?.terms]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!checkout && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promotions, { serviceId: service._id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-3 px-4",
		children: [!checkout && (copy?.promotion || fallback?.promotion) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "whitespace-pre-line rounded-xl bg-brand-50 p-5 font-semibold text-brand-800",
			children: copy?.promotion || fallback?.promotion
		}), blocks.map(([title, value]) => value?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "rounded-xl border border-copy-200 bg-paper px-5 py-4 text-ink",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer font-bold",
				children: title
			}), typeof value === "string" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 whitespace-pre-wrap break-words leading-7",
				children: value
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 list-disc space-y-2 pl-6",
				children: value.map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: v }, i))
			})]
		}, title) : null)]
	})] });
}
function Detail({ slug }) {
	const { data, isPending, isError } = useCatalogue();
	const s = data?.find((item) => item.slug === slug);
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "min-h-[60vh] bg-section py-10 text-ink",
			children: s ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mx-auto mb-6 max-w-5xl space-y-4 px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "text-sm text-brand-700",
							href: "/",
							children: ["← ", getText({
								en: "Home",
								hinglish: "Home",
								hi: "होम"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl font-bold",
							children: s.name
						}),
						s.image && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: s.image,
							className: "max-h-72 rounded-xl",
							alt: s.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: s.description }),
						!s.plans.length && s.pricePaise !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-lg font-semibold",
							children: [
								"₹",
								(s.pricePaise / 100).toLocaleString("en-IN"),
								s.gstPercent ? " + " + s.gstPercent + "% GST" : "",
								s.validityDays ? " · " + s.validityDays + " days" : ""
							]
						}),
						s.comingSoon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Coming soon" }) : s.code === "SAFAR_SURAKSHA" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-block rounded-xl bg-brand-600 px-5 py-3 font-semibold text-paper",
							href: "/wahano-safar-suraksha#wahano-safar-suraksha-plans",
							children: getText({
								en: "View plans",
								hi: "प्लान देखें",
								hinglish: "Plans dekhein"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceOffers, { service: s }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceCopy, { slug })
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "p-10 text-center",
				children: isPending ? "Loading…" : isError ? "Unable to load service." : "Service unavailable."
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFooter, {})
	] });
}
//#endregion
export { ServiceCopy as n, Detail as t };
