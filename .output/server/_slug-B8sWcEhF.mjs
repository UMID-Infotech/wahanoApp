import { r as __toESM } from "./_runtime.mjs";
import { n as ApiError } from "./_ssr/api-C1mvH5KA.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "./_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Route } from "./_slug-Cdrwx1dc.mjs";
import { i as useSafarSurakshaText, t as SafarSurakshaLanguageProvider } from "./_ssr/SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { C as ShieldCheck, Et as CircleCheck, Gt as ArrowRight, Kt as ArrowLeft, Ut as BadgeCheck, a as WalletCards, c as UsersRound, ot as HeartPulse } from "./_libs/lucide-react.mjs";
import { t as SafarSurakshaHeader } from "./_ssr/SafarSurakshaHeader-DOt3YN0l.mjs";
import { n as useQuery } from "./_libs/tanstack__react-query.mjs";
import { i as ServiceCopy, r as SafarSurakshaFooter } from "./_ssr/ServiceContent-TER65beg.mjs";
import { t as SafarSurakshaBottomNav } from "./_ssr/SafarSurakshaBottomNav-DcIkNgQk.mjs";
import { a as getSafarSurakshaPlanBySlug } from "./_ssr/safarSurakshaPlanService-DGvBsu-L.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-B8sWcEhF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PlanIcon({ type, className = "h-4 w-4" }) {
	switch (type) {
		case "medical": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className });
		case "family": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className });
		case "disability": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletCards, { className });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className });
	}
}
var TEXT = {
	back: {
		hinglish: "Saare Plans Dekhein",
		hi: "सभी प्लान देखें",
		en: "Back to all plans"
	},
	highlights: {
		hinglish: "Protection Highlights",
		hi: "सुरक्षा की मुख्य विशेषताएं",
		en: "Protection Highlights"
	},
	benefits: {
		hinglish: "Covered Benefits",
		hi: "शामिल लाभ",
		en: "Benefits Covered"
	},
	priceNote: {
		hinglish: "*Indicative pricing. Final pricing applicable plan terms ke subject me hogi.",
		hi: "*सांकेतिक कीमत। अंतिम कीमत लागू प्लान शर्तों के अधीन होगी।",
		en: "*Indicative pricing. Final pricing is subject to applicable plan terms."
	},
	termsNote: {
		hinglish: "Limits, eligibility, exclusions aur claim conditions plan ki official terms ke according hongi.",
		hi: "सीमाएं, पात्रता, अपवर्जन और क्लेम शर्तें प्लान की आधिकारिक शर्तों के अनुसार होंगी।",
		en: "Limits, eligibility, exclusions and claim conditions follow the plan's official terms."
	},
	notFoundTitle: {
		hinglish: "Plan nahi mila",
		hi: "प्लान नहीं मिला",
		en: "Plan not found"
	},
	notFoundBody: {
		hinglish: "Yeh plan available nahi hai ya hata diya gaya hai.",
		hi: "यह प्लान उपलब्ध नहीं है या हटा दिया गया है।",
		en: "This plan is not available or has been removed."
	},
	errorBody: {
		hinglish: "Plan load nahi ho paaya. Kripya dobara try karein.",
		hi: "प्लान लोड नहीं हो पाया। कृपया दोबारा प्रयास करें।",
		en: "We couldn't load this plan. Please try again."
	}
};
function PlanDetailRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanDetailPage, {}) });
}
function PlanDetailPage() {
	const { slug } = Route.useParams();
	const { getText } = useSafarSurakshaText();
	const { data: plan, isPending, isError, error } = useQuery({
		queryKey: ["safar-suraksha-plan", slug],
		queryFn: () => getSafarSurakshaPlanBySlug(slug),
		retry: (failureCount, err) => !(err instanceof ApiError && err.status === 404) && failureCount < 2
	});
	const isNotFound = isError && error instanceof ApiError && error.status === 404;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-section text-ink",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:pb-20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/wahano-safar-suraksha",
						hash: "wahano-safar-suraksha-plans",
						className: "inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), getText(TEXT.back)]
					}), isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanSkeleton, {}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-[24px] border border-copy-200 bg-paper p-8 text-center shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mx-auto h-12 w-12 text-brand-200" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-4 text-2xl font-black tracking-tight",
								children: isNotFound ? getText(TEXT.notFoundTitle) : getText(TEXT.errorBody)
							}),
							isNotFound && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-copy-600",
								children: getText(TEXT.notFoundBody)
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanDetail, { plan }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceCopy, {})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFooter, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	});
}
function PlanSkeleton() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]",
		"aria-busy": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-[24px] bg-paper lg:h-[420px]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-3/4 animate-pulse rounded-xl bg-paper" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-1/2 animate-pulse rounded-xl bg-paper" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-32 animate-pulse rounded-2xl bg-paper" })
			]
		})]
	});
}
function PlanHeroImage({ plan, alt }) {
	const sources = [plan.image.hero, plan.image.card].filter((src) => Boolean(src));
	const [sourceIndex, setSourceIndex] = (0, import_react.useState)(0);
	const src = sources[sourceIndex];
	if (!src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-full min-h-64 w-full items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-20 w-20 text-brand-200" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt,
		onError: () => setSourceIndex((current) => current + 1),
		className: "h-full min-h-64 w-full object-cover object-center"
	});
}
function PlanDetail({ plan }) {
	const { getText } = useSafarSurakshaText();
	const name = getText(plan.name);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mt-5 space-y-6 lg:space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid overflow-hidden rounded-[24px] border border-copy-200 bg-paper shadow-md shadow-copy-200/50 lg:grid-cols-[1.05fr_0.95fr] lg:rounded-[32px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative overflow-hidden bg-brand-50 lg:min-h-[460px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanHeroImage, {
						plan,
						alt: name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/10 to-transparent" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col justify-center p-5 sm:p-8 lg:p-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [plan.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-brand-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-3.5 w-3.5 shrink-0" }), getText(plan.audience)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full border border-copy-200 bg-paper px-3 py-1.5 text-[11px] font-bold text-copy-600",
								children: plan.provider.name
							})]
						}),
						!plan.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-xs font-bold uppercase tracking-wide text-copy-500",
							children: getText(plan.audience)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 text-[1.9rem] font-black leading-[1.1] tracking-[-0.04em] text-ink sm:text-4xl",
							children: name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm font-bold leading-6 text-brand-700 sm:text-base",
							children: getText(plan.tagline)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm leading-7 text-copy-600 sm:text-base",
							children: getText(plan.summary)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 border-t border-copy-100 pt-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pb-1 text-base font-black text-copy-700",
										children: "₹"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-4xl font-black leading-none tracking-[-0.045em] text-ink",
										children: plan.price.amount.toLocaleString("en-IN")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pb-1 text-sm font-semibold text-copy-500",
										children: plan.validityDays ? " · " + plan.validityDays + " days" : ""
									})
								]
							}), plan.price.isPlaceholder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs leading-5 text-copy-500",
								children: getText(TEXT.priceNote)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 flex flex-col gap-3 sm:flex-row",
							children: plan.purchaseEnabled === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground",
								children: plan.comingSoon ? "Coming soon" : "Sales paused"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/$slug/apply",
								params: { slug: plan.slug },
								className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover",
								children: [getText(plan.ctas.purchase.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 shrink-0" })]
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[24px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-black tracking-tight sm:text-2xl",
					children: getText(TEXT.highlights)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
					children: plan.highlights.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 rounded-2xl border border-copy-200 bg-section p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanIcon, {
								type: item.icon,
								className: "h-5 w-5"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-bold leading-5 text-copy-700",
							children: getText(item.text)
						})]
					}, index))
				})]
			}),
			plan.benefits.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[24px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-black tracking-tight sm:text-2xl",
						children: getText(TEXT.benefits)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-5 grid gap-3 sm:grid-cols-2",
						children: plan.benefits.map((benefit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-3 rounded-2xl border border-copy-200 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-5 w-5 shrink-0 text-brand-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-bold leading-6 text-copy-800",
								children: getText(benefit.title)
							})]
						}, benefit.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-brand-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs leading-5 text-copy-600",
							children: getText(TEXT.termsNote)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[24px] bg-brand-700 p-6 text-paper shadow-lg shadow-brand-900/10 sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xl font-black leading-7",
						children: name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-brand-50",
						children: getText(plan.tagline)
					}),
					plan.purchaseEnabled === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground",
						children: plan.comingSoon ? "Coming soon" : "Sales paused"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/$slug/apply",
						params: { slug: plan.slug },
						className: "mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-paper px-6 text-sm font-black text-brand-700 transition hover:bg-brand-50 sm:w-auto",
						children: [getText(plan.ctas.purchase.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				]
			})
		]
	});
}
//#endregion
export { PlanDetailRoute as component };
