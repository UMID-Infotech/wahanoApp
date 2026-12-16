import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText, t as SafarSurakshaLanguageProvider } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { A as PhoneCall, B as Mail, Bt as ArrowRight, D as Plus, E as ReceiptIndianRupee, Nt as Building2, O as Play, P as Minus, S as ShieldCheck, bt as CircleQuestionMark, ht as Clock8, it as HandHelping, l as User, n as Waypoints, nt as Headset, o as Video, rt as Handshake, s as Users, t as X, xt as CircleCheck, z as MapPin } from "../_libs/lucide-react.mjs";
import { n as site_default, t as SafarSurakshaHeader } from "./SafarSurakshaHeader-w-OZUsyo.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Promotions, r as SafarSurakshaFooter } from "./ServiceContent-C1aj39Fd.mjs";
import { t as SafarSurakshaBottomNav } from "./SafarSurakshaBottomNav-DcIkNgQk.mjs";
import { o as getSafarSurakshaPlans } from "./safarSurakshaPlanService-CW-K8FK0.mjs";
import { i as useAbout } from "./useAbout-Da2cHO00.mjs";
import { a as useEducationCategories, n as education_default } from "./useEducationCategories-BCHe53vC.mjs";
import { s as submitEnquiry } from "./enquiryService-CO2_oq1_.mjs";
import { a as getFaqs } from "./faqService-Dq_fmFWB.mjs";
import { a as getEducationVideos } from "./educationService-DXK31kq7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/wahano-safar-suraksha-CMef9Oru.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var statColours = [
	{
		card: "border-danger-200 bg-danger-50 hover:border-danger-300",
		value: "text-danger-600"
	},
	{
		card: "border-review-200 bg-review-50 hover:border-review-300",
		value: "text-review-600"
	},
	{
		card: "border-info-200 bg-info-50 hover:border-info-300",
		value: "text-info-600"
	},
	{
		card: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
		value: "text-highlight-600"
	}
];
function AboutSection() {
	const { getText } = useSafarSurakshaText();
	const { about, isLoading } = useAbout();
	const sectionRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, {
			threshold: .12,
			rootMargin: "0px 0px -40px 0px"
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	const scrollToPlans = () => {
		document.getElementById(about.cta.targetSection.replace(/^(?:insurance|safar-suraksha)-/, "wahano-safar-suraksha-"))?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "wahano-safar-suraksha-about",
		"aria-busy": "true",
		className: "scroll-mt-16 bg-section py-6 sm:py-12 lg:scroll-mt-24 lg:pt-8 lg:pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-7xl items-center gap-5 px-4 sm:gap-8 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-hidden": "true",
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-40 animate-pulse rounded bg-copy-200" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 w-full max-w-xl animate-pulse rounded-lg bg-copy-200" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden space-y-3 lg:block",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-full max-w-2xl animate-pulse rounded bg-copy-200" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-5/6 max-w-2xl animate-pulse rounded bg-copy-200" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-2/3 max-w-2xl animate-pulse rounded bg-copy-200" })
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: "rounded-[22px] border border-copy-200/80 bg-paper p-2.5 shadow-lg shadow-copy-200/40 sm:rounded-[28px] sm:p-7 lg:p-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2 sm:gap-4",
					children: [
						0,
						1,
						2,
						3
					].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 animate-pulse rounded-xl bg-copy-100 sm:h-24 sm:rounded-2xl" }, item))
				})
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "wahano-safar-suraksha-about",
		className: "scroll-mt-16 bg-section py-6 sm:py-12 lg:scroll-mt-24 lg:pt-8 lg:pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-7xl items-center gap-5 px-4 sm:gap-8 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]",
							children: getText(about.eyebrow)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2 max-w-2xl text-[1.65rem] font-black leading-[1.12] tracking-[-0.035em] text-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]",
							children: getText(about.title)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 hidden space-y-4 lg:block",
							children: about.description.map((paragraph, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-2xl text-base leading-7 text-copy-600",
								children: getText(paragraph)
							}, index))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: scrollToPlans,
							className: "group mt-7 hidden items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800 lg:inline-flex",
							children: [getText(about.cta.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "transition-transform duration-300 group-hover:translate-x-1",
								children: "→"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-[22px] border border-copy-200/80 bg-paper p-2.5 shadow-lg shadow-copy-200/40 sm:rounded-[28px] sm:p-7 lg:p-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2 sm:gap-4",
							children: about.stats.map((stat, index) => {
								const colours = statColours[index % statColours.length] ?? statColours[0];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `min-w-0 rounded-xl border p-2.5 transition-all duration-500 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none sm:rounded-2xl sm:p-4 lg:hover:-translate-y-1 ${colours.card} ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
									style: { transitionDelay: `${250 + index * 90}ms` },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `break-words text-2xl font-black leading-tight ${colours.value}`,
										children: stat.value
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm leading-5 text-copy-700 lg:text-xs",
										children: getText(stat.label)
									})]
								}, index);
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `mt-4 hidden items-start gap-2.5 rounded-2xl bg-brand-600 p-5 text-paper shadow-sm transition-all delay-500 duration-700 lg:block ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper/15 text-xl font-black",
								children: "✓"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm font-bold leading-6",
								children: getText(about.quote)
							})]
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: scrollToPlans,
					className: "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-paper px-4 text-base font-bold text-brand-700 transition hover:bg-brand-50 lg:hidden",
					children: [getText(about.cta.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "→"
					})]
				})
			]
		})
	});
}
var quick_benefits_default = { items: [
	{
		"icon": "shield",
		"title": {
			"hinglish": "Dedicated Customer Support",
			"hi": "समर्पित कस्टमर सपोर्ट",
			"en": "Dedicated Customer Support"
		},
		"description": {
			"hinglish": "Jab bhi aapko madad chahiye, hum bas ek call door hain.",
			"hi": "जब भी आपको मदद की ज़रूरत हो, हम बस एक कॉल की दूरी पर हैं।",
			"en": "We're just a call away whenever you need assistance."
		}
	},
	{
		"icon": "medical",
		"title": {
			"hinglish": "Quick Response & Resolution",
			"hi": "त्वरित प्रतिक्रिया और समाधान",
			"en": "Quick Response & Resolution"
		},
		"description": {
			"hinglish": "Apni requests par samay par madad aur updates paaiye.",
			"hi": "अपने अनुरोधों पर समय पर सहायता और अपडेट पाएं।",
			"en": "Get timely assistance and updates on your requests."
		}
	},
	{
		"icon": "family",
		"title": {
			"hinglish": "Customer-First Approach",
			"hi": "ग्राहक-प्रथम दृष्टिकोण",
			"en": "Customer-First Approach"
		},
		"description": {
			"hinglish": "Har driver maayne rakhta hai. Aapki chintaayein aur santushti sabse pehle aati hain.",
			"hi": "हर ड्राइवर मायने रखता है। आपकी चिंताएं और संतुष्टि सबसे पहले आती हैं।",
			"en": "Every driver matters. Your concerns and satisfaction come first."
		}
	},
	{
		"icon": "digital",
		"title": {
			"hinglish": "Reliable Support, Every Step",
			"hi": "भरोसेमंद सपोर्ट, हर कदम पर",
			"en": "Reliable Support, Every Step"
		},
		"description": {
			"hinglish": "Apni service journey mein transparent communication ke saath informed rahiye.",
			"hi": "अपनी सर्विस यात्रा में पारदर्शी संवाद के साथ जानकारी में रहें।",
			"en": "Stay informed with transparent communication throughout your service journey."
		}
	}
] };
function getBenefitAppearance$1(type) {
	switch (type) {
		case "shield": return {
			Icon: Headset,
			card: "border-danger-200 bg-danger-50 hover:border-danger-300",
			icon: "bg-danger-600 shadow-danger-600/20"
		};
		case "medical": return {
			Icon: Clock8,
			card: "border-review-200 bg-review-50 hover:border-review-300",
			icon: "bg-review-600 shadow-review-600/20"
		};
		case "family": return {
			Icon: Handshake,
			card: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
			icon: "bg-highlight-500 shadow-highlight-500/20"
		};
		case "digital": return {
			Icon: ShieldCheck,
			card: "border-info-200 bg-info-50 hover:border-info-300",
			icon: "bg-info-600 shadow-info-600/20"
		};
		default: return {
			Icon: CircleCheck,
			card: "border-info-200 bg-info-50 hover:border-info-300",
			icon: "bg-info-600 shadow-info-600/20"
		};
	}
}
function QuickBenefitsSection() {
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-section",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-7xl px-4 pt-0 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8 lg:pt-12 lg:pb-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4",
				children: quick_benefits_default.items.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BenefitCard, {
					icon: item.icon,
					title: getText(item.title),
					description: getText(item.description)
				}, index))
			})
		})
	});
}
function BenefitCard({ icon, title, description }) {
	const appearance = getBenefitAppearance$1(icon);
	const Icon = appearance.Icon;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `group flex h-full min-h-[105px] min-w-0 flex-col rounded-[18px] border p-3.5 shadow-sm transition duration-300 motion-reduce:transform-none motion-reduce:transition-none sm:rounded-2xl sm:p-5 lg:min-h-0 lg:hover:-translate-y-1 lg:hover:shadow-lg ${appearance.card}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-paper shadow-md sm:h-11 sm:w-11 ${appearance.icon}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					"aria-hidden": "true",
					strokeWidth: 2,
					className: "h-5 w-5 sm:h-6 sm:w-6"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-3 break-words text-[12px] font-black leading-4 text-ink sm:mt-4 sm:text-sm sm:leading-5",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 hidden text-[11px] leading-[1.1rem] text-copy-600 sm:mt-2 sm:text-xs sm:leading-5 lg:block",
				children: description
			})
		]
	});
}
function getBenefitAppearance(type) {
	switch (type) {
		case "shield": return {
			Icon: ReceiptIndianRupee,
			tile: "border-danger-200 bg-danger-50 hover:border-danger-300",
			icon: "bg-danger-600 shadow-danger-600/20"
		};
		case "medical": return {
			Icon: HandHelping,
			tile: "border-review-200 bg-review-50 hover:border-review-300",
			icon: "bg-review-600 shadow-review-600/20"
		};
		case "disability": return {
			Icon: Waypoints,
			tile: "border-info-200 bg-info-50 hover:border-info-300",
			icon: "bg-info-600 shadow-info-600/20"
		};
		case "family": return {
			Icon: Users,
			tile: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
			icon: "bg-highlight-500 shadow-highlight-500/20"
		};
		default: return {
			Icon: ShieldCheck,
			tile: "border-danger-200 bg-danger-50 hover:border-danger-300",
			icon: "bg-danger-600 shadow-danger-600/20"
		};
	}
}
var PLAN_BENEFITS = [
	{
		icon: "shield",
		text: {
			hinglish: "Challan Check & Pay",
			hi: "चालान चेक और भुगतान",
			en: "Challan Check & Pay"
		}
	},
	{
		icon: "medical",
		text: {
			hinglish: "24×7 Legal Help",
			hi: "24×7 कानूनी सहायता",
			en: "24×7 Legal Help"
		}
	},
	{
		icon: "disability",
		text: {
			hinglish: "Free 1100 Points*",
			hi: "1100 फ्री पॉइंट्स*",
			en: "Free 1100 Points*"
		}
	},
	{
		icon: "family",
		text: {
			hinglish: "Free Wahano Safar Suraksha",
			hi: "फ्री वाहनो सफर सुरक्षा",
			en: "Free Wahano Safar Suraksha"
		}
	}
];
var SECTION_TEXT = {
	eyebrow: {
		hinglish: "PROTECTION PLANS",
		hi: "सुरक्षा प्लान",
		en: "PROTECTION PLANS"
	},
	title: {
		hinglish: "Apne Safar Ke Liye Sahi Protection Choose Karein",
		hi: "अपने सफर के लिए सही सुरक्षा चुनें",
		en: "Choose the Right Protection for Your Journey"
	},
	description: {
		hinglish: "Available driver protection plans ko explore karein, benefits samjhein aur apni requirement ke according plan choose karein.",
		hi: "उपलब्ध ड्राइवर सुरक्षा प्लान देखें, उनके लाभ समझें और अपनी आवश्यकता के अनुसार सही प्लान चुनें।",
		en: "Explore available driver protection plans, understand their benefits and choose protection that suits your needs."
	},
	loadError: {
		hinglish: "Plans abhi load nahi ho paaye. Kripya thodi der baad dobara try karein.",
		hi: "प्लान अभी लोड नहीं हो पाए। कृपया थोड़ी देर बाद दोबारा प्रयास करें।",
		en: "We couldn't load the plans right now. Please try again in a moment."
	},
	labels: {
		detailsNote: {
			hinglish: "Detailed benefits, limits, eligibility, exclusions aur claim conditions plan detail page par available hain.",
			hi: "विस्तृत लाभ, सीमाएं, पात्रता, अपवर्जन और क्लेम शर्तें प्लान विवरण पेज पर उपलब्ध हैं।",
			en: "Detailed benefits, limits, eligibility, exclusions and claim conditions are available on the plan detail page."
		},
		priceNote: {
			hinglish: "*Indicative pricing. Final pricing applicable plan terms ke subject me hogi.",
			hi: "*सांकेतिक कीमत। अंतिम कीमत लागू प्लान शर्तों के अधीन होगी।",
			en: "*Indicative pricing. Final pricing is subject to applicable plan terms."
		}
	}
};
function SafarSurakshaPlansSection() {
	const { getText } = useSafarSurakshaText();
	const sectionRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	const { data: plans = [], isPending, isError } = useQuery({
		queryKey: ["safar-suraksha-plans"],
		queryFn: getSafarSurakshaPlans
	});
	const activePlans = plans.filter((plan) => plan.status === "active");
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, {
			threshold: .08,
			rootMargin: "0px 0px -40px 0px"
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	if (!isPending && !isError && activePlans.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "wahano-safar-suraksha-plans",
		className: "scroll-mt-16 overflow-hidden bg-paper py-4 sm:py-6 lg:scroll-mt-24 lg:py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `max-w-3xl transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:mx-auto lg:text-center ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]",
						children: getText(SECTION_TEXT.eyebrow)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-4 hidden text-[2.8rem] font-black leading-[1.08] tracking-[-0.035em] text-ink lg:block",
						children: getText(SECTION_TEXT.title)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 hidden text-base leading-7 text-copy-600 lg:mx-auto lg:block lg:max-w-2xl",
						children: getText(SECTION_TEXT.description)
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mt-3 max-w-5xl space-y-4 lg:mt-10 lg:space-y-7",
				children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-[300px] animate-pulse rounded-[22px] border border-copy-200 bg-copy-50 lg:h-[470px] lg:rounded-[28px]",
					"aria-busy": "true"
				}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-copy-200 bg-section p-6 text-center text-sm font-semibold text-copy-600",
					children: getText(SECTION_TEXT.loadError)
				}) : activePlans.map((plan, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanCard, {
					plan,
					planIndex: index,
					getText,
					isVisible
				}, plan._id))
			})]
		})
	});
}
function PlanCard({ plan, planIndex, getText, isVisible }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: `group overflow-hidden rounded-[22px] border border-copy-200 bg-paper shadow-md shadow-copy-200/50 transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:rounded-[28px] lg:shadow-sm lg:hover:border-brand-200 lg:hover:shadow-xl lg:hover:shadow-brand-100/40 ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`,
		style: { transitionDelay: `${120 + planIndex * 100}ms` },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid lg:grid-cols-[0.9fr_1.1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative h-[clamp(110px,17svh,145px)] overflow-hidden bg-brand-50 lg:aspect-auto lg:h-auto lg:min-h-[470px]",
				children: [plan.image.card ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: plan.image.card,
					alt: getText(plan.name),
					loading: "lazy",
					className: "absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 lg:group-hover:scale-[1.025]"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 flex items-center justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-16 w-16 text-brand-200 lg:h-20 lg:w-20" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ink/10 to-transparent lg:h-20" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-center bg-paper p-3.5 lg:bg-section lg:p-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 lg:gap-2",
						children: [plan.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-xs font-black uppercase leading-4 tracking-wide text-brand-700 lg:px-3 lg:py-1.5 lg:text-[9px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-3.5 w-3.5 shrink-0" }), getText(plan.audience)]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full border border-copy-200 bg-paper px-2.5 py-1 text-xs font-bold leading-4 text-copy-600 lg:px-3 lg:py-1.5 lg:text-[9px]",
							children: plan.provider.name
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-2 text-xl font-black leading-tight tracking-[-0.035em] text-ink lg:mt-5 lg:text-3xl",
						children: getText(plan.name)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[13px] font-bold leading-[1.15rem] text-brand-700 lg:mt-2 lg:text-sm lg:leading-6",
						children: getText(plan.tagline)
					}),
					plan.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 hidden max-w-xl text-sm leading-6 text-copy-600 lg:block",
						children: getText(plan.summary)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-2 lg:mt-6 lg:gap-2.5",
						children: PLAN_BENEFITS.map((item, index) => {
							const appearance = getBenefitAppearance(item.icon);
							const BenefitIcon = appearance.Icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex min-w-0 items-start gap-2 rounded-xl border p-2.5 transition-[border-color,box-shadow] duration-200 hover:shadow-sm lg:items-center lg:gap-2.5 lg:px-3 lg:py-3 ${appearance.tile}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-paper shadow-sm lg:h-9 lg:w-9 lg:rounded-xl ${appearance.icon}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BenefitIcon, {
										"aria-hidden": "true",
										strokeWidth: 2,
										className: "h-4 w-4 lg:h-5 lg:w-5"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 break-words text-[12px] font-bold leading-[1.1rem] text-copy-900 lg:text-[11px] lg:leading-4",
									children: getText(item.text)
								})]
							}, index);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 border-t border-copy-100 pt-2.5 lg:mt-6 lg:border-0 lg:pt-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pb-1 text-sm font-black text-copy-700 lg:text-base",
									children: "₹"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[1.9rem] font-black leading-none tracking-[-0.045em] text-ink lg:text-4xl",
									children: plan.price.amount.toLocaleString("en-IN")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pb-0.5 text-sm font-semibold text-copy-500 lg:pb-1 lg:text-xs",
									children: plan.validityDays ? " · " + plan.validityDays + " days" : ""
								})
							]
						}), plan.price.isPlaceholder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[11px] leading-4 text-copy-500 lg:text-[9px]",
							children: getText(SECTION_TEXT.labels.priceNote)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-2 gap-2 lg:mt-6 lg:flex lg:gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/$slug",
							params: { slug: plan.slug },
							className: "inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-brand-600 bg-paper px-2 text-center text-sm font-black text-brand-700 transition hover:bg-brand-50 lg:min-h-12 lg:gap-2 lg:px-6 lg:text-xs",
							children: [getText(plan.ctas.explore.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 shrink-0" })]
						}), plan.purchaseEnabled === false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground",
							children: plan.comingSoon ? "Coming soon" : "Sales paused"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/$slug/apply",
							params: { slug: plan.slug },
							className: "inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand-600 px-2 text-center text-sm font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover lg:min-h-12 lg:gap-2 lg:px-6 lg:text-xs",
							children: [getText(plan.ctas.purchase.label), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 shrink-0" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 hidden items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3 lg:flex",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 shrink-0 text-brand-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] leading-5 text-copy-600",
							children: getText(SECTION_TEXT.labels.detailsNote)
						})]
					})
				]
			})]
		})
	});
}
function EducationSection() {
	const { getText } = useSafarSurakshaText();
	const sectionRef = (0, import_react.useRef)(null);
	const { categories: editableCategories } = useEducationCategories();
	const allTab = education_default.categories.find((category) => category.id === "all");
	const categoryTabs = [...allTab ? [allTab] : [], ...editableCategories];
	const { data: videos = [], isPending, isError } = useQuery({
		queryKey: ["education-videos"],
		queryFn: getEducationVideos
	});
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	const [activeCategory, setActiveCategory] = (0, import_react.useState)("all");
	const [selectedVideo, setSelectedVideo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, {
			threshold: .12,
			rootMargin: "0px 0px -60px 0px"
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!selectedVideo) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const handleEscape = (event) => {
			if (event.key === "Escape") setSelectedVideo(null);
		};
		window.addEventListener("keydown", handleEscape);
		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener("keydown", handleEscape);
		};
	}, [selectedVideo]);
	const visibleVideos = activeCategory === "all" ? videos : videos.filter((video) => video.category === activeCategory);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "wahano-safar-suraksha-education",
		className: "scroll-mt-16 overflow-hidden bg-section py-8 sm:scroll-mt-24 sm:py-20 lg:py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-4 w-4" }), getText(education_default.eyebrow)]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2.5 max-w-3xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.035em] text-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem]",
							children: getText(education_default.title)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 hidden max-w-2xl text-base leading-7 text-copy-600 lg:block",
							children: getText(education_default.description)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-7 ${isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`,
					"aria-label": "Video categories",
					children: categoryTabs.map((category) => {
						const active = category.id === activeCategory;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveCategory(category.id),
							"aria-pressed": active,
							className: `shrink-0 rounded-xl border px-3 py-2 text-sm font-bold transition-all duration-300 sm:px-4 sm:py-2.5 lg:text-xs ${active ? "border-brand-600 bg-brand-600 text-paper shadow-sm" : "border-copy-200 bg-paper text-copy-600 hover:border-brand-200 hover:text-brand-700"}`,
							children: getText(category.label)
						}, category.id);
					})
				}),
				isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-col gap-2.5 sm:mt-8 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-4",
					"aria-busy": "true",
					children: [
						0,
						1,
						2,
						3
					].map((placeholder) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 animate-pulse rounded-2xl border border-copy-200 bg-paper md:h-64" }, placeholder))
				}) : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-sm text-copy-500",
					children: "Videos are unavailable right now. Please try again later."
				}) : visibleVideos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-sm text-copy-500",
					children: "No videos available yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-col gap-2.5 sm:mt-8 md:grid md:grid-cols-2 md:gap-5 lg:grid-cols-4",
					children: visibleVideos.map((video, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoCard, {
						video,
						index,
						isVisible,
						getText,
						onPlay: () => setSelectedVideo(video)
					}, video._id))
				})
			]
		})
	}), selectedVideo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoModal, {
		video: selectedVideo,
		getText,
		onClose: () => setSelectedVideo(null)
	})] });
}
function VideoCard({ video, index, isVisible, getText, onPlay }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPlay,
		className: `group flex w-full items-stretch overflow-hidden rounded-2xl border border-copy-200 bg-paper text-left shadow-sm transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none md:block lg:hover:-translate-y-1 lg:hover:border-brand-200 lg:hover:shadow-lg ${isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`,
		style: { transitionDelay: `${180 + index * 100}ms` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-video w-[39%] shrink-0 overflow-hidden bg-copy-200 md:w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: video.thumbnail,
					alt: "",
					loading: "lazy",
					className: "absolute inset-0 h-full w-full object-cover transition-transform duration-500 lg:group-hover:scale-105"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-ink/15 transition-colors duration-300 lg:group-hover:bg-ink/30" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-paper bg-ink/45 text-paper shadow-lg backdrop-blur-sm md:h-11 md:w-11",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "ml-0.5 h-4 w-4 fill-current md:h-5 md:w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute bottom-1 right-1 rounded-md bg-ink/80 px-1.5 py-0.5 text-[11px] font-bold text-paper md:bottom-2 md:right-2 md:px-2 md:py-1 md:text-[9px]",
					children: video.duration
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col justify-center p-3 md:min-h-[112px] md:p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "line-clamp-3 text-base font-black leading-5 tracking-[-0.015em] text-ink md:line-clamp-2 md:leading-6",
					children: getText(video.title)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 hidden line-clamp-2 text-xs leading-5 text-copy-600 lg:block",
					children: getText(video.description)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 hidden text-[10px] font-semibold text-copy-400 lg:block",
					children: getText(video.meta)
				})
			]
		})]
	});
}
function VideoModal({ video, getText, onClose }) {
	const closeButtonRef = (0, import_react.useRef)(null);
	const embedUrl = getYouTubeEmbedUrl(video.youtubeUrl);
	(0, import_react.useEffect)(() => {
		const previouslyFocused = document.activeElement;
		closeButtonRef.current?.focus();
		return () => previouslyFocused?.focus();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[9999] flex items-center justify-center bg-ink/90 sm:px-4 sm:py-6",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": getText(video.title),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex h-[100svh] w-full flex-col justify-center overflow-hidden bg-ink shadow-2xl sm:h-auto sm:max-w-5xl sm:rounded-[24px]",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					ref: closeButtonRef,
					type: "button",
					onClick: onClose,
					"aria-label": "Close video",
					className: "absolute right-3 top-[max(12px,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-paper/20 bg-ink/80 text-paper shadow-lg backdrop-blur-md sm:top-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative aspect-video w-full bg-overlay",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
						src: embedUrl,
						title: getText(video.title),
						className: "absolute inset-0 h-full w-full",
						allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
						allowFullScreen: true
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-h-[35svh] overflow-y-auto bg-paper px-5 py-4 sm:max-h-none sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "pr-10 text-lg font-black text-ink",
							children: getText(video.title)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 hidden text-sm leading-5 text-copy-600 lg:block",
							children: getText(video.description)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 hidden text-[10px] font-semibold text-copy-400 lg:block",
							children: getText(video.meta)
						})
					]
				})
			]
		})
	});
}
function getYouTubeEmbedUrl(url) {
	let videoId = "";
	try {
		const parsedUrl = new URL(url);
		if (parsedUrl.hostname.includes("youtu.be")) videoId = parsedUrl.pathname.replace("/", "");
		else {
			videoId = parsedUrl.searchParams.get("v") ?? "";
			if (!videoId && parsedUrl.pathname.includes("/embed/")) videoId = parsedUrl.pathname.split("/embed/")[1]?.split("/")[0] ?? "";
		}
	} catch {
		return url;
	}
	return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}
var faq_default = {
	eyebrow: {
		"hinglish": "COMMON QUESTIONS",
		"hi": "आम सवाल",
		"en": "COMMON QUESTIONS"
	},
	title: {
		"hinglish": "Safar Suraksha ko lekar aapke sawaal",
		"hi": "सफर सुरक्षा से जुड़े आपके सवाल",
		"en": "Your Questions About Safar Suraksha"
	},
	description: {
		"hinglish": "Protection plan choose karne se pehle jo baatein drivers aksar poochte hain, unke simple jawab yahan dekhein.",
		"hi": "सुरक्षा प्लान चुनने से पहले ड्राइवरों द्वारा अक्सर पूछे जाने वाले सवालों के आसान जवाब यहां देखें।",
		"en": "Find simple answers to common questions drivers may have before choosing a protection plan."
	},
	infoCard: {
		"title": {
			"hinglish": "Decision lene se pehle samajhna zaroori hai",
			"hi": "फैसला लेने से पहले समझना ज़रूरी है",
			"en": "Understand Before You Decide"
		},
		"description": {
			"hinglish": "Benefits, eligibility, limits aur exclusions ko detail mein samajhne ke liye plan details zaroor check karein.",
			"hi": "लाभ, पात्रता, सीमाएं और अपवर्जन को विस्तार से समझने के लिए प्लान विवरण ज़रूर देखें।",
			"en": "Review the plan details carefully to understand benefits, eligibility, limits and exclusions."
		}
	},
	faqs: [
		{
			"id": "what-is-safar-suraksha",
			"question": {
				"hinglish": "Safar Suraksha kya hai?",
				"hi": "सफर सुरक्षा क्या है?",
				"en": "What is Safar Suraksha?"
			},
			"answer": {
				"hinglish": "Safar Suraksha drivers ke liye available protection plans ko samajhne aur suitable plan explore karne ka ek simple platform experience hai.",
				"hi": "सफर सुरक्षा ड्राइवरों के लिए उपलब्ध सुरक्षा प्लान को समझने और उपयुक्त प्लान देखने का एक सरल प्लेटफॉर्म अनुभव है।",
				"en": "Safar Suraksha provides drivers with a simple way to understand and explore available protection plans."
			}
		},
		{
			"id": "who-is-it-for",
			"question": {
				"hinglish": "Ye protection kis ke liye hai?",
				"hi": "यह सुरक्षा किसके लिए है?",
				"en": "Who is this protection designed for?"
			},
			"answer": {
				"hinglish": "Available plans primarily drivers aur unki protection needs ko dhyan mein rakhkar present kiye ja rahe hain. Exact eligibility selected plan ke applicable terms par depend karegi.",
				"hi": "उपलब्ध प्लान मुख्य रूप से ड्राइवरों और उनकी सुरक्षा आवश्यकताओं को ध्यान में रखकर प्रस्तुत किए जाते हैं। वास्तविक पात्रता चुने गए प्लान की लागू शर्तों पर निर्भर करेगी।",
				"en": "Available plans are presented primarily around driver protection needs. Actual eligibility depends on the applicable terms of the selected plan."
			}
		},
		{
			"id": "accident-support",
			"question": {
				"hinglish": "Accident hone par kya support mil sakta hai?",
				"hi": "दुर्घटना होने पर क्या सहायता मिल सकती है?",
				"en": "What support may be available after an accident?"
			},
			"answer": {
				"hinglish": "Support selected protection plan ke benefits par depend karega. Accident protection, eligible medical expenses aur disability-related benefits jaise features applicable plan mein available ho sakte hain.",
				"hi": "सहायता चुने गए सुरक्षा प्लान के लाभों पर निर्भर करेगी। दुर्घटना सुरक्षा, पात्र मेडिकल खर्च और विकलांगता से जुड़े लाभ जैसे फीचर लागू प्लान में उपलब्ध हो सकते हैं।",
				"en": "Support depends on the selected plan. Features may include accident protection, eligible medical expense benefits and disability-related benefits, subject to the applicable plan terms."
			}
		},
		{
			"id": "how-to-start-claim",
			"question": {
				"hinglish": "Claim kaise initiate kiya jata hai?",
				"hi": "क्लेम कैसे शुरू किया जाता है?",
				"en": "How is a claim initiated?"
			},
			"answer": {
				"hinglish": "Claim ke case mein relevant support channel ko inform karna aur required documents provide karna hota hai. Exact process aur documents applicable plan ke according vary kar sakte hain.",
				"hi": "क्लेम की स्थिति में संबंधित सहायता चैनल को सूचित करना और आवश्यक दस्तावेज़ उपलब्ध कराना होता है। वास्तविक प्रक्रिया और दस्तावेज़ लागू प्लान के अनुसार अलग हो सकते हैं।",
				"en": "A claim generally involves informing the relevant support channel and providing required documents. The exact process and documentation may vary according to the applicable plan."
			}
		},
		{
			"id": "every-accident-covered",
			"question": {
				"hinglish": "Kya har accident automatically covered hota hai?",
				"hi": "क्या हर दुर्घटना अपने आप कवर होती है?",
				"en": "Is every accident automatically covered?"
			},
			"answer": {
				"hinglish": "Nahi. Coverage eligibility, benefit limits, exclusions, documentation aur applicable policy conditions par depend karti hai. Plan details ko purchase se pehle carefully check karein.",
				"hi": "नहीं। कवरेज पात्रता, लाभ सीमाओं, अपवर्जन, दस्तावेज़ और लागू पॉलिसी शर्तों पर निर्भर करती है। खरीदने से पहले प्लान विवरण ध्यान से देखें।",
				"en": "No. Coverage depends on eligibility, benefit limits, exclusions, documentation and applicable policy conditions. Review the plan details carefully before purchase."
			}
		},
		{
			"id": "where-to-check-details",
			"question": {
				"hinglish": "Plan ki complete details kahan check kar sakte hain?",
				"hi": "प्लान की पूरी जानकारी कहां देख सकते हैं?",
				"en": "Where can I check complete plan details?"
			},
			"answer": {
				"hinglish": "Wahano Safar Suraksha Plans section mein Explore More par click karke selected plan ke benefits, important information aur applicable conditions detail mein dekh sakte hain.",
				"hi": "वाहनो सफर सुरक्षा प्लान सेक्शन में Explore More पर क्लिक करके चुने गए प्लान के लाभ, महत्वपूर्ण जानकारी और लागू शर्तें विस्तार से देख सकते हैं।",
				"en": "Use Explore More in the Wahano Safar Suraksha Plans section to review the selected plan's benefits, important information and applicable conditions."
			}
		}
	]
};
var faqColours = [
	{
		background: "bg-danger-50",
		border: "border-danger-200 hover:border-danger-300",
		active: "border-danger-300 shadow-danger-100/50",
		badge: "bg-danger-600",
		toggle: "bg-danger-100 text-danger-700",
		heading: "text-danger-700",
		divider: "border-danger-100",
		focus: "focus-visible:ring-danger-300"
	},
	{
		background: "bg-review-50",
		border: "border-review-200 hover:border-review-300",
		active: "border-review-300 shadow-review-100/50",
		badge: "bg-review-600",
		toggle: "bg-review-100 text-review-700",
		heading: "text-review-700",
		divider: "border-review-100",
		focus: "focus-visible:ring-review-300"
	},
	{
		background: "bg-info-50",
		border: "border-info-200 hover:border-info-300",
		active: "border-info-300 shadow-info-100/50",
		badge: "bg-info-600",
		toggle: "bg-info-100 text-info-700",
		heading: "text-info-700",
		divider: "border-info-100",
		focus: "focus-visible:ring-info-300"
	},
	{
		background: "bg-highlight-50",
		border: "border-highlight-200 hover:border-highlight-300",
		active: "border-highlight-300 shadow-highlight-100/50",
		badge: "bg-highlight-500",
		toggle: "bg-highlight-100 text-highlight-700",
		heading: "text-highlight-700",
		divider: "border-highlight-100",
		focus: "focus-visible:ring-highlight-300"
	}
];
function SafarSurakshaFaqSection() {
	const { getText } = useSafarSurakshaText();
	const sectionRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	const [openFaq, setOpenFaq] = (0, import_react.useState)(null);
	const [faqs, setFaqs] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getFaqs("SAFAR_SURAKSHA").then((items) => {
			if (!cancelled) setFaqs(items);
		}).catch(() => {
			if (!cancelled) setFaqs(faq_default.faqs);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, {
			threshold: .12,
			rootMargin: "0px 0px -60px 0px"
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	const toggleFaq = (id) => {
		setOpenFaq((current) => current === id ? null : id);
	};
	if (faqs !== null && faqs.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "wahano-safar-suraksha-faq",
		className: "scroll-mt-16 overflow-hidden bg-paper py-8 sm:scroll-mt-24 sm:py-20 lg:py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-7xl gap-5 px-4 sm:gap-10 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:sticky lg:top-28 lg:self-start ${isVisible ? "translate-y-0 opacity-100 lg:translate-x-0" : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, {
							"aria-hidden": "true",
							className: "h-4 w-4"
						}), getText(faq_default.eyebrow)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2.5 max-w-xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.035em] text-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]",
						children: getText(faq_default.title)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 hidden max-w-xl text-base leading-7 text-copy-600 lg:block",
						children: getText(faq_default.description)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `mt-8 hidden max-w-xl rounded-[24px] border border-info-200 bg-info-50 p-5 shadow-sm transition-all delay-200 duration-700 ease-out lg:block ${isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-11 w-11 items-center justify-center rounded-xl bg-info-600 text-paper shadow-md shadow-info-600/20",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									"aria-hidden": "true",
									className: "h-5 w-5",
									strokeWidth: 2
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-4 text-sm font-black leading-6 text-ink",
								children: getText(faq_default.infoCard.title)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs leading-6 text-copy-600",
								children: getText(faq_default.infoCard.description)
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `transition-all delay-100 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${isVisible ? "translate-y-0 opacity-100 lg:translate-x-0" : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 sm:space-y-3",
					children: [faqs === null && [
						0,
						1,
						2,
						3
					].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						"aria-hidden": "true",
						className: "h-[60px] animate-pulse rounded-xl border border-copy-200 bg-copy-100 sm:h-[76px] sm:rounded-2xl"
					}, row)), (faqs ?? []).map((faq, index) => {
						const isOpen = openFaq === faq.id;
						const answerId = `safar-suraksha-faq-answer-${faq.id}`;
						const questionId = `safar-suraksha-faq-question-${faq.id}`;
						const colours = faqColours[index % faqColours.length] ?? faqColours[0];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: `overflow-hidden rounded-xl border transition-all duration-300 motion-reduce:transition-none sm:rounded-2xl ${colours.background} ${isOpen ? `${colours.active} shadow-lg` : `${colours.border} hover:shadow-sm`}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								id: questionId,
								type: "button",
								onClick: () => toggleFaq(faq.id),
								"aria-expanded": isOpen,
								"aria-controls": answerId,
								className: `flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset sm:gap-5 sm:rounded-2xl sm:px-6 sm:py-6 ${colours.focus}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex min-w-0 items-start gap-2.5 sm:gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: `mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black text-paper shadow-sm lg:text-[10px] ${colours.badge}`,
										children: String(index + 1).padStart(2, "0")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `min-w-0 break-words pt-0.5 text-base font-black leading-5 transition-colors duration-300 sm:pt-1 sm:leading-6 lg:text-[15px] ${isOpen ? colours.heading : "text-ink"}`,
										children: getText(faq.question)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 sm:h-9 sm:w-9 ${isOpen ? `${colours.badge} text-paper` : colours.toggle}`,
									children: isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" })
								})]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								id: answerId,
								role: "region",
								"aria-labelledby": questionId,
								hidden: !isOpen,
								className: `border-t bg-paper/60 px-4 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-6 ${colours.divider}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm leading-6 text-copy-600 sm:pl-11 sm:leading-7",
									children: getText(faq.answer)
								})
							})]
						}, faq.id);
					})]
				})
			})]
		})
	});
}
var callback_default = {
	eyebrow: {
		"hinglish": "NEED HELP?",
		"hi": "मदद चाहिए?",
		"en": "NEED HELP?"
	},
	title: {
		"hinglish": "Plan samajhna hai? Hum aapko call karenge.",
		"hi": "प्लान समझना है? हम आपको कॉल करेंगे।",
		"en": "Need Help Understanding a Plan? We'll Call You."
	},
	description: {
		"hinglish": "Apna naam aur mobile number share karein. Hamari team aapse contact karke available protection plans samjhane mein help karegi.",
		"hi": "अपना नाम और मोबाइल नंबर साझा करें। हमारी टीम आपसे संपर्क करके उपलब्ध सुरक्षा प्लान समझने में मदद करेगी।",
		"en": "Share your name and mobile number. Our team can contact you to help explain the available protection plans."
	},
	points: [
		{
			"hinglish": "Simple plan explanation",
			"hi": "प्लान की आसान जानकारी",
			"en": "Simple plan explanation"
		},
		{
			"hinglish": "Benefits aur conditions samjhein",
			"hi": "लाभ और शर्तें समझें",
			"en": "Understand benefits and conditions"
		},
		{
			"hinglish": "Aapke sawaalon ke jawab",
			"hi": "आपके सवालों के जवाब",
			"en": "Answers to your questions"
		}
	],
	contact: {
		"title": {
			"hinglish": "Direct Contact",
			"hi": "सीधे संपर्क करें",
			"en": "Direct Contact"
		},
		"businessLabel": {
			"hinglish": "Business",
			"hi": "व्यवसाय",
			"en": "Business"
		},
		"phoneLabel": {
			"hinglish": "Call Us",
			"hi": "कॉल करें",
			"en": "Call Us"
		},
		"emailLabel": {
			"hinglish": "Email",
			"hi": "ईमेल",
			"en": "Email"
		},
		"addressLabel": {
			"hinglish": "Office Address",
			"hi": "ऑफिस पता",
			"en": "Office Address"
		}
	},
	form: {
		"name": {
			"label": {
				"hinglish": "Aapka Naam",
				"hi": "आपका नाम",
				"en": "Your Name"
			},
			"placeholder": {
				"hinglish": "Naam enter karein",
				"hi": "अपना नाम दर्ज करें",
				"en": "Enter your name"
			}
		},
		"phone": {
			"label": {
				"hinglish": "Mobile Number",
				"hi": "मोबाइल नंबर",
				"en": "Mobile Number"
			},
			"placeholder": {
				"hinglish": "10 digit mobile number",
				"hi": "10 अंकों का मोबाइल नंबर",
				"en": "10 digit mobile number"
			}
		},
		"button": {
			"hinglish": "Call Back Request",
			"hi": "कॉल बैक अनुरोध",
			"en": "Call Back Request"
		},
		"privacyNote": {
			"hinglish": "Aapki details sirf callback request ke liye use ki jayengi.",
			"hi": "आपकी जानकारी केवल कॉल बैक अनुरोध के लिए उपयोग की जाएगी।",
			"en": "Your details will only be used for your callback request."
		}
	}
};
var SENDING_TEXT = {
	hinglish: "Bhej rahe hain...",
	hi: "भेजा जा रहा है...",
	en: "Sending..."
};
var SUCCESS_TEXT = {
	hinglish: "Dhanyavaad! Hamari team jaldi hi aapko call karegi.",
	hi: "धन्यवाद! हमारी टीम जल्द ही आपको कॉल करेगी।",
	en: "Thank you! Our team will call you shortly."
};
function CallbackRequestSection() {
	const { getText } = useSafarSurakshaText();
	const sectionRef = (0, import_react.useRef)(null);
	const [isVisible, setIsVisible] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [website, setWebsite] = (0, import_react.useState)("");
	const [isSending, setIsSending] = (0, import_react.useState)(false);
	const [isSent, setIsSent] = (0, import_react.useState)(false);
	const [submitError, setSubmitError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const section = sectionRef.current;
		if (!section) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) {
				setIsVisible(true);
				observer.disconnect();
			}
		}, {
			threshold: .15,
			rootMargin: "0px 0px -60px 0px"
		});
		observer.observe(section);
		return () => observer.disconnect();
	}, []);
	const handlePhoneChange = (value) => {
		setPhone(value.replace(/\D/g, "").slice(0, 10));
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSending) return;
		setIsSending(true);
		setIsSent(false);
		setSubmitError("");
		try {
			await submitEnquiry({
				name: name.trim(),
				phone,
				website
			});
			setName("");
			setPhone("");
			setIsSent(true);
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
		} finally {
			setIsSending(false);
		}
	};
	const callablePhone = site_default.support.phone.replace(/[^\d+]/g, "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		ref: sectionRef,
		id: "callback-request",
		className: "scroll-mt-16 bg-section py-8 sm:scroll-mt-24 sm:py-20 lg:py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-[24px] bg-callback shadow-2xl shadow-brand-900/10 sm:rounded-[30px]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid lg:grid-cols-[1fr_0.85fr]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `relative overflow-hidden p-5 text-paper transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:p-8 lg:col-start-1 lg:row-start-1 lg:p-12 lg:pb-0 ${isVisible ? "translate-y-0 opacity-100 lg:translate-x-0" : "translate-y-4 opacity-0 lg:translate-y-0 lg:-translate-x-8"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-paper/5" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-brand-500/25" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative z-10",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-brand-100 lg:text-xs lg:tracking-[0.18em]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4" }), getText(callback_default.eyebrow)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "mt-2.5 max-w-2xl text-[1.7rem] font-black leading-[1.12] tracking-[-0.04em] sm:mt-5 sm:text-4xl lg:text-[2.8rem] lg:leading-[1.08]",
											children: getText(callback_default.title)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-5 hidden max-w-xl text-base leading-7 text-brand-50/90 lg:block",
											children: getText(callback_default.description)
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `flex items-center bg-paper p-4 transition-all delay-150 duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:p-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-9 ${isVisible ? "translate-y-0 opacity-100 lg:translate-x-0" : "translate-y-4 opacity-0 lg:translate-y-0 lg:translate-x-8"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSubmit,
								className: "relative w-full overflow-hidden rounded-[20px] border border-copy-200 bg-paper p-4 shadow-lg shadow-copy-200/40 sm:rounded-[24px] sm:p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "callback-name",
										className: "text-sm font-bold text-copy-700 lg:text-xs",
										children: getText(callback_default.form.name.label)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 flex items-center gap-3 rounded-xl border border-copy-200 bg-copy-50 px-4 transition-all duration-300 focus-within:border-brand-500 focus-within:bg-paper focus-within:ring-4 focus-within:ring-brand-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "h-4 w-4 shrink-0 text-copy-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "callback-name",
											type: "text",
											value: name,
											onChange: (event) => setName(event.target.value),
											required: true,
											autoComplete: "name",
											placeholder: getText(callback_default.form.name.placeholder),
											className: "h-11 w-full bg-transparent text-base text-ink outline-none placeholder:text-copy-400 sm:h-12 lg:text-sm"
										})]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 sm:mt-5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "callback-phone",
											className: "text-sm font-bold text-copy-700 lg:text-xs",
											children: getText(callback_default.form.phone.label)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex items-center gap-3 rounded-xl border border-copy-200 bg-copy-50 px-4 transition-all duration-300 focus-within:border-brand-500 focus-within:bg-paper focus-within:ring-4 focus-within:ring-brand-100",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4 shrink-0 text-copy-400" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "border-r border-copy-200 pr-3 text-sm font-bold text-copy-600 lg:text-xs",
													children: "+91"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "callback-phone",
													type: "tel",
													inputMode: "numeric",
													value: phone,
													onChange: (event) => handlePhoneChange(event.target.value),
													required: true,
													minLength: 10,
													maxLength: 10,
													pattern: "[6-9][0-9]{9}",
													title: "10-digit mobile number",
													autoComplete: "tel",
													placeholder: getText(callback_default.form.phone.placeholder),
													className: "h-11 w-full bg-transparent text-base text-ink outline-none placeholder:text-copy-400 sm:h-12 lg:text-sm"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										"aria-hidden": "true",
										className: "absolute -left-[9999px] h-0 w-0 overflow-hidden",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "callback-website",
											children: "Website"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "callback-website",
											type: "text",
											tabIndex: -1,
											autoComplete: "off",
											value: website,
											onChange: (event) => setWebsite(event.target.value)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: isSending,
										className: "group mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-lg shadow-brand-600/20 transition-all duration-300 hover:bg-brand-hover focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-70 sm:mt-6 sm:min-h-12 lg:text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4" }), isSending ? getText(SENDING_TEXT) : getText(callback_default.form.button)]
									}),
									isSent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "status",
										className: "mt-3 rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-center text-sm font-semibold text-success-800",
										children: getText(SUCCESS_TEXT)
									}),
									submitError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "alert",
										className: "mt-3 rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-center text-sm font-semibold text-danger-700",
										children: submitError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-center text-xs leading-5 text-copy-500 sm:mt-4 lg:text-[10px] lg:leading-5 lg:text-copy-400",
										children: getText(callback_default.form.privacyNote)
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden p-5 pt-4 text-paper sm:p-8 lg:col-start-1 lg:row-start-2 lg:block lg:px-12 lg:pb-12 lg:pt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-3",
								children: callback_default.points.map((point, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper/15",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-semibold",
										children: getText(point)
									})]
								}, index))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 rounded-2xl border border-paper/15 bg-paper/10 p-5 backdrop-blur-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-black uppercase tracking-[0.15em] text-brand-100",
									children: getText(callback_default.contact.title)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 grid gap-4 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactItem, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }),
											label: getText(callback_default.contact.businessLabel),
											value: site_default.contact.businessName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactItem, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneCall, { className: "h-4 w-4" }),
											label: getText(callback_default.contact.phoneLabel),
											value: site_default.support.phone,
											href: callablePhone ? `tel:${callablePhone}` : void 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactItem, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "h-4 w-4" }),
											label: getText(callback_default.contact.emailLabel),
											value: site_default.support.email,
											href: `mailto:${site_default.support.email}`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContactItem, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }),
											label: getText(callback_default.contact.addressLabel),
											value: site_default.contact.address
										})
									]
								})]
							})]
						})
					]
				})
			})
		})
	});
}
function ContactItem({ icon, label, value, href }) {
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper/15 text-paper",
		children: icon
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[9px] font-bold uppercase tracking-wide text-brand-100/70",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 break-words text-xs font-bold leading-5 text-paper",
			children: value
		})]
	})] });
	if (href) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href,
		className: "flex items-start gap-3 rounded-xl transition-opacity hover:opacity-80",
		children: content
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-start gap-3",
		children: content
	});
}
function SafarSurakshaLandingPage() {
	(0, import_react.useEffect)(() => {
		const { hash, pathname, search } = window.location;
		if (/^#(?:insurance|safar-suraksha)-(home|about|plans|education|faq)$/.test(hash)) {
			const nextHash = hash.replace(/^#(?:insurance|safar-suraksha)-/, "#wahano-safar-suraksha-");
			window.history.replaceState(window.history.state, "", pathname + search + nextHash);
			document.getElementById(nextHash.slice(1))?.scrollIntoView();
		}
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "wahano-safar-suraksha-home",
		className: "min-h-screen bg-paper text-ink",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promotions, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaPlansSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EducationSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AboutSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickBenefitsSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFaqSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CallbackRequestSection, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaFooter, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	});
}
function SafarSurakshaPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLandingPage, {}) });
}
//#endregion
export { SafarSurakshaPage as component };
