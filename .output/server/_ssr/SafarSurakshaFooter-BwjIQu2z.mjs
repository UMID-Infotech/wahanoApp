import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { At as Check, C as ShieldCheck, G as Mail, N as Phone, P as PhoneCall, Ut as ArrowUpRight, Wt as ArrowRight, Z as Layers, a as WalletCards, at as HeartPulse, b as Star, c as UsersRound } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaFooter-BwjIQu2z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CustomPlanIcon({ url, children, className = "inline-block size-5 shrink-0 align-middle" }) {
	const [failed, mark] = (0, import_react.useState)("");
	if (!url || !/^https:\/\//i.test(url) || url === failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		alt: "",
		loading: "lazy",
		referrerPolicy: "no-referrer",
		src: url,
		className: className + " object-contain",
		onError: () => mark(url)
	}, url);
}
function PlanIcon({ type, className = "h-4 w-4" }) {
	switch (type) {
		case "medical": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className });
		case "family": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className });
		case "disability": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletCards, { className });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomPlanIcon, {
			url: type,
			className,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className })
		});
	}
}
function ServiceGlyph({ url, review }) {
	const [failed, mark] = (0, import_react.useState)("");
	const Fallback = review ? Star : Layers;
	return /^https?:\/\//i.test(url) && failed !== url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		alt: "",
		loading: "lazy",
		referrerPolicy: "no-referrer",
		className: "size-12 rounded-lg bg-paper object-contain p-1",
		src: url,
		onError: () => mark(url)
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fallback, { size: 34 });
}
function useCatalogue() {
	return useQuery({
		queryKey: ["website-service-plans"],
		queryFn: async () => (await apiRequest("/api/services?include=plans")).services,
		refetchInterval: 6e4
	});
}
var detail = (s) => s.code === "SAFAR_SURAKSHA" ? "/wahano-safar-suraksha" : "/services/" + s.slug;
var explore = {
	en: "Explore more",
	hi: "और जानें",
	hinglish: "Aur dekhein"
};
var soon = {
	en: "Coming soon",
	hi: "जल्द आ रहा है",
	hinglish: "Jald aa raha hai"
};
var button = "inline-block rounded-xl bg-brand-600 px-5 py-3 font-bold text-paper hover:bg-brand-hover";
function slidesFor(services) {
	return services.filter((s) => s.isActive && s.webVisible && !s.comingSoon).flatMap((s) => s.plans.filter((p) => p.showOnHomepageSlider && p.status === "active" && p.image.hero?.trim()).map((p) => ({
		s,
		p
	})));
}
function Slider({ services }) {
	const slides = slidesFor(services);
	const count = slides.length;
	const [i, set] = (0, import_react.useState)(0);
	const [paused, pause] = (0, import_react.useState)(false);
	const [hover, hold] = (0, import_react.useState)(false);
	const { getText: t } = useSafarSurakshaText();
	(0, import_react.useEffect)(() => {
		if (count < 2 || paused || hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const timer = window.setInterval(() => set((v) => (v + 1) % count), 6500);
		return () => window.clearInterval(timer);
	}, [
		count,
		paused,
		hover
	]);
	const slide = slides[i % count];
	if (!slide) return null;
	const { s, p } = slide;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": t({
			en: "Featured plans",
			hi: "खास प्लान",
			hinglish: "Featured plans"
		}),
		className: "my-5 w-full max-w-none px-4 lg:px-8",
		onMouseEnter: () => hold(true),
		onMouseLeave: () => hold(false),
		onFocusCapture: (e) => {
			if (e.target.matches(":focus-visible")) pause(true);
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "overflow-hidden rounded-driver-banner bg-brand text-paper shadow-nav-active",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative isolate overflow-hidden bg-hero-base lg:flex lg:min-h-[clamp(440px,28vw,575px)] lg:items-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", {
						className: "relative block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[72%]",
						children: [
							p.media?.mobileBanner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
								media: "(max-width: 640px)",
								srcSet: p.media.mobileBanner
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "block w-full lg:h-full lg:object-cover lg:object-right",
								src: p.image.hero,
								alt: t(p.name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "absolute inset-0 bg-hero-mobile lg:hidden"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: "absolute inset-0 hidden bg-hero-desktop lg:block"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative bg-brand px-6 pb-8 pt-4 sm:px-10 lg:w-[54%] lg:bg-transparent lg:py-11 lg:pl-[5%]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-highlight",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									size: 18,
									"aria-hidden": "true"
								}), s.name]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-4 text-4xl font-black tracking-tight text-white lg:text-[clamp(2.75rem,3.6vw,5rem)] lg:leading-[1.1]",
								children: t(p.name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-lg font-semibold text-brand-200 sm:text-xl",
								children: t(p.tagline)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 line-clamp-3 max-w-[64ch] text-sm leading-relaxed text-brand-100 xl:text-base",
								children: t(p.summary)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "my-6 grid max-w-xl gap-x-4 gap-y-3 text-sm font-semibold sm:grid-cols-2 empty:hidden",
								children: p.highlights.filter((h) => h.showOnBanner).slice(0, 4).map((h, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CustomPlanIcon, {
										url: h.icon,
										children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "grid size-5 shrink-0 place-items-center rounded-full bg-brand-highlight text-brand",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
												"aria-hidden": "true",
												size: 13,
												strokeWidth: 3
											})
										})]
									}), t(h.text)]
								}, k))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								className: "group mt-2 inline-flex items-center gap-4 rounded-full bg-brand-highlight px-6 py-3.5 font-bold text-brand transition-colors hover:bg-paper focus-visible:outline-paper focus-visible:outline-2 focus-visible:outline-offset-4",
								href: s.code === "SAFAR_SURAKSHA" ? "/" + p.slug : detail(s) + "#plan-" + p.slug,
								children: [
									t(p.ctas.explore.label) || t(explore),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										"aria-hidden": "true",
										size: 20,
										className: "motion-safe:transition-transform group-hover:translate-x-1"
									})
								]
							})
						]
					})
				]
			}, p._id), count > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-center gap-4 border-t border-white/15 py-1 text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "p-3",
						"aria-label": t({
							en: "Previous",
							hi: "पिछला",
							hinglish: "Pichhla"
						}),
						onClick: () => set((i + count - 1) % count),
						children: "←"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						i % count + 1,
						" / ",
						count
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "p-3",
						"aria-label": t({
							en: "Next",
							hi: "अगला",
							hinglish: "Agla"
						}),
						onClick: () => set((i + 1) % count),
						children: "→"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "p-3 text-sm",
						onClick: () => pause(!paused),
						children: paused ? t({
							en: "Play",
							hi: "चलाएँ",
							hinglish: "Play"
						}) : t({
							en: "Pause",
							hi: "रोकें",
							hinglish: "Pause"
						})
					})
				]
			})]
		})
	});
}
function HomepageServices() {
	const { data = [], isError, isPending, refetch } = useCatalogue();
	const { getText: t } = useSafarSurakshaText();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-busy": "true",
		className: "h-56 animate-pulse bg-section"
	});
	if (isError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		className: "block mx-auto p-6",
		onClick: () => void refetch(),
		children: t({
			en: "Retry loading services",
			hi: "सेवाएं फिर से लोड करें",
			hinglish: "Services dobara load karein"
		})
	});
	const services = data.filter((s) => s.isActive && s.webVisible);
	if (!services.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, { services }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "services",
		className: "w-full px-4 py-8 lg:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-6 flex items-center gap-3 text-3xl font-black tracking-tight before:h-8 before:w-1.5 before:rounded-full before:bg-brand-highlight",
			children: t({
				en: "Our Services",
				hi: "हमारी सेवाएं",
				hinglish: "Hamari Services"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4",
			children: services.map((s) => {
				const image = s.plans[0]?.image.card || s.image;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "flex flex-col overflow-hidden rounded-2xl border border-copy-200 bg-paper shadow-sm transition-shadow hover:shadow-lg",
					children: [image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						loading: "lazy",
						className: "aspect-[2/1] w-full bg-brand-50 object-contain",
						src: image,
						alt: ""
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: "relative grid aspect-[2/1] w-full place-items-center overflow-hidden bg-service-cover",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid size-16 place-items-center rounded-2xl border border-white/30 bg-white/10 text-brand-highlight shadow-[0_0_0_24px_#ffffff0a,0_0_0_48px_#ffffff08,0_0_0_72px_#ffffff06]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceGlyph, {
								url: s.icon,
								review: s.code === "REVIEW_RATING"
							})
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col items-start gap-3 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-bold text-brand-700",
								children: s.comingSoon ? t(soon) : t({
									en: "Active",
									hi: "सक्रिय",
									hinglish: "Active"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xl font-bold",
								children: s.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-auto line-clamp-3 text-sm leading-relaxed text-copy-600",
								children: s.description || t(s.plans[0]?.summary)
							}),
							!s.comingSoon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								className: "font-bold text-brand-700",
								href: detail(s),
								children: [t(explore), " →"]
							})
						]
					})]
				}, s._id);
			})
		})]
	})] });
}
function PlanExtras({ plan: p }) {
	const { getText: t } = useSafarSurakshaText();
	const video = p.media?.webVideo;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [t(p.longDescription) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "my-5 whitespace-pre-line",
		children: t(p.longDescription)
	}), video && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(video) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		className: "my-6 block font-bold text-brand-700",
		href: video,
		target: "_blank",
		rel: "noopener noreferrer",
		children: [
			p.media?.webThumbnail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "mb-2 w-full max-w-xl rounded-xl",
				loading: "lazy",
				src: p.media.webThumbnail,
				alt: ""
			}),
			"▶",
			" ",
			t({
				en: "Watch tutorial",
				hi: "वीडियो देखें",
				hinglish: "Video dekhein"
			})
		]
	})] });
}
function ServiceOffers({ service: s }) {
	const { getText: t } = useSafarSurakshaText();
	(0, import_react.useEffect)(() => {
		const id = location.hash.slice(1);
		if (id.startsWith("plan-")) document.getElementById(id)?.scrollIntoView();
	}, [s.slug]);
	if (s.comingSoon) return null;
	const path = s.code === "REVIEW_RATING" ? "/driver/subscriptions" : s.badgeRequests ? "/driver/verification" : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6 px-4",
		children: [s.plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			id: "plan-" + p.slug,
			className: "scroll-mt-24 space-y-4 rounded-2xl border border-copy-200 bg-paper p-6",
			children: [
				p.image.hero && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.image.hero,
					className: "max-h-96 w-full object-contain",
					alt: ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-2xl font-bold",
					children: t(p.name)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(p.tagline) }),
				p.image.card && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "max-h-60 max-w-full rounded-xl",
					alt: "",
					src: p.image.card
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(p.summary) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanExtras, { plan: p }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-bold",
					children: [
						"₹",
						p.price.amount.toLocaleString("en-IN"),
						p.price.gstPercent ? " + " + p.price.gstPercent + "% GST" : ""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: p.highlights.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomPlanIcon, {
						url: h.icon,
						children: "✓"
					}),
					" ",
					t(h.text)
				] }, i)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "list-inside list-disc",
					children: p.benefits.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: b.icon ? "list-none" : void 0,
						children: [
							b.icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomPlanIcon, {
								url: b.icon,
								children: "•"
							}),
							" ",
							t(b.title)
						]
					}, i))
				}),
				s.code === "SAFAR_SURAKSHA" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: button,
					href: "/" + p.slug,
					children: t(explore)
				})
			]
		}, p._id)), path && (s.purchaseEnabled || s.badgeRequests) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			className: button,
			href: path,
			children: [
				t({
					en: "Continue to driver dashboard",
					hi: "ड्राइवर डैशबोर्ड पर जाएँ",
					hinglish: "Driver dashboard par jaayein"
				}),
				" ",
				"→"
			]
		})]
	});
}
var footer_default = {
	brand: {
		"name": {
			"hinglish": "Wahano Driver Protection",
			"hi": "Wahano ड्राइवर प्रोटेक्शन",
			"en": "Wahano Driver Protection"
		},
		"description": {
			"hinglish": "Drivers ke liye protection plans ko simple language mein samajhne, explore karne aur suitable option choose karne ka ek easy experience.",
			"hi": "ड्राइवरों के लिए सुरक्षा प्लान को आसान भाषा में समझने, देखने और उपयुक्त विकल्प चुनने का एक सरल अनुभव।",
			"en": "A simple way for drivers to understand, explore and choose available protection plans."
		}
	},
	company: {
		"name": "Wahano Mobility Solutions Private Limited",
		"email": "support@wahano.in",
		"phone": "+91-9403891081",
		"cin": "CIN - U63122UW2026PTC259730"
	},
	columns: [{
		"id": "explore",
		"title": {
			"hinglish": "Explore",
			"hi": "एक्सप्लोर करें",
			"en": "Explore"
		},
		"links": [
			{
				"label": {
					"hinglish": "Home",
					"hi": "होम",
					"en": "Home"
				},
				"href": "#wahano-safar-suraksha-home"
			},
			{
				"label": {
					"hinglish": "About",
					"hi": "हमारे बारे में",
					"en": "About"
				},
				"href": "#wahano-safar-suraksha-about"
			},
			{
				"label": {
					"hinglish": "Protection Plans",
					"hi": "सुरक्षा प्लान",
					"en": "Protection Plans"
				},
				"href": "#wahano-safar-suraksha-plans"
			}
		]
	}, {
		"id": "help",
		"title": {
			"hinglish": "Help & Learn",
			"hi": "मदद और जानकारी",
			"en": "Help & Learn"
		},
		"links": [
			{
				"label": {
					"hinglish": "Learn / Education",
					"hi": "जानें / शिक्षा",
					"en": "Learn / Education"
				},
				"href": "#wahano-safar-suraksha-education"
			},
			{
				"label": {
					"hinglish": "Common Questions",
					"hi": "आम सवाल",
					"en": "Common Questions"
				},
				"href": "#wahano-safar-suraksha-faq"
			},
			{
				"label": {
					"hinglish": "Request Callback",
					"hi": "कॉल बैक अनुरोध",
					"en": "Request Callback"
				},
				"href": "#callback-request"
			}
		]
	}],
	callback: {
		"title": {
			"hinglish": "Plan samajhne mein help chahiye?",
			"hi": "प्लान समझने में मदद चाहिए?",
			"en": "Need Help Understanding a Plan?"
		},
		"description": {
			"hinglish": "Apni details share karein aur callback request karein.",
			"hi": "अपनी जानकारी साझा करें और कॉल बैक का अनुरोध करें।",
			"en": "Share your details and request a callback."
		},
		"button": {
			"hinglish": "Call Back Request",
			"hi": "कॉल बैक अनुरोध",
			"en": "Call Back Request"
		},
		"href": "#callback-request"
	},
	disclaimer: {
		"hinglish": "Coverage, eligibility, benefits, exclusions, limits aur claims applicable plan aur policy terms ke subject mein honge. Purchase se pehle complete plan details zaroor review karein.",
		"hi": "कवरेज, पात्रता, लाभ, अपवर्जन, सीमाएं और क्लेम लागू प्लान और पॉलिसी शर्तों के अधीन होंगे। खरीदने से पहले पूरी प्लान जानकारी ज़रूर देखें।",
		"en": "Coverage, eligibility, benefits, exclusions, limits and claims are subject to the applicable plan and policy terms. Review complete plan details before purchase."
	},
	copyright: {
		"hinglish": "© {year} Wahano. All rights reserved.",
		"hi": "© {year} Wahano. सर्वाधिकार सुरक्षित।",
		"en": "© {year} Wahano. All rights reserved."
	},
	developerCredit: {
		"prefix": {
			"hinglish": "Website Design & Development by",
			"hi": "वेबसाइट डिज़ाइन एवं डेवलपमेंट",
			"en": "Website Design & Development by"
		},
		"name": "UMID Infotech",
		"url": "https://www.umidinfotech.in/"
	}
};
function SafarSurakshaFooter() {
	const { getText } = useSafarSurakshaText();
	const footerRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const footer = footerRef.current;
		if (!footer) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, { threshold: .1 });
		observer.observe(footer);
		return () => {
			observer.disconnect();
		};
	}, []);
	const scrollToSection = (href) => {
		if (!href.startsWith("#")) return;
		const element = document.querySelector(href);
		if (element) element.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
	const copyright = getText(footer_default.copyright).replace("{year}", String(currentYear));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		ref: footerRef,
		className: "overflow-hidden bg-footer text-paper",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.7fr_0.7fr_1fr] lg:gap-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `
              transition-all
              duration-700
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-paper shadow-lg shadow-brand-950/30",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-lg font-black tracking-[-0.025em] text-brand-highlight",
									children: "WAHANO"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-200",
									children: getText(footer_default.brand.name)
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-sm text-sm leading-7 text-brand-200",
								children: getText(footer_default.brand.description)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 space-y-2.5 text-sm text-brand-200",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-paper",
										children: footer_default.company.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `mailto:${footer_default.company.email}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-brand-highlight",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4 shrink-0 text-brand-400" }), footer_default.company.email]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: `tel:${footer_default.company.phone.replace(/[^+\d]/g, "")}`,
										className: "flex items-center gap-2 transition-colors duration-300 hover:text-brand-highlight",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4 shrink-0 text-brand-400" }), footer_default.company.phone]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold tracking-wide text-brand-highlight",
										children: footer_default.company.cin
									})
								]
							})
						]
					}),
					footer_default.columns.map((column, columnIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `
                  transition-all
                  duration-700
                  ease-out

                  ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                `,
						style: { transitionDelay: `${120 + columnIndex * 100}ms` },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-black uppercase tracking-[0.16em] text-paper",
							children: getText(column.title)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 space-y-3",
							children: column.links.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => scrollToSection(link.href),
								className: "group flex items-center gap-1.5 text-left text-sm text-brand-200 transition-colors duration-300 hover:text-brand-highlight",
								children: [getText(link.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-3 w-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" })]
							}, link.href))
						})]
					}, column.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `
              transition-all
              duration-700
              delay-300
              ease-out

              ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
            `,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-[22px] border border-paper/10 bg-paper/[0.05] p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/15 text-brand-highlight",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-sm font-black leading-6 text-paper",
									children: getText(footer_default.callback.title)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs leading-5 text-brand-200",
									children: getText(footer_default.callback.description)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => scrollToSection(footer_default.callback.href),
									className: "mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-highlight px-4 text-xs font-black text-brand transition-all duration-300 hover:-translate-y-0.5 hover:bg-paper",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-3.5 w-3.5" }), getText(footer_default.callback.button)]
								})
							]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `
            mt-12
            rounded-2xl
            border
            border-paper/10
            bg-paper/[0.03]
            px-5
            py-4

            transition-all
            duration-700
            delay-400
            ease-out

            ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}
          `,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-brand-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] leading-5 text-brand-highlight sm:text-xs sm:leading-6",
						children: getText(footer_default.disclaimer)
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-paper/10 bg-overlay/20",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-brand-200",
							children: copyright
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/privacy-policy",
							className: "inline-flex min-h-11 w-fit items-center text-xs font-semibold text-copy-300 underline underline-offset-4 hover:text-paper",
							children: getText({
								hinglish: "Privacy Policy",
								hi: "गोपनीयता नीति",
								en: "Privacy Policy"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden text-xs text-copy-700 sm:inline",
							children: "•"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-brand-200",
							children: [
								getText(footer_default.developerCredit.prefix),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: footer_default.developerCredit.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "font-black text-brand-highlight transition-colors duration-300 hover:text-paper",
									children: footer_default.developerCredit.name
								})
							]
						})
					]
				})
			})
		})]
	});
}
//#endregion
export { SafarSurakshaFooter as a, PlanIcon as i, HomepageServices as n, ServiceOffers as o, PlanExtras as r, useCatalogue as s, CustomPlanIcon as t };
