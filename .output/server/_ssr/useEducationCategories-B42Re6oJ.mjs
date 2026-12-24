import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useEducationCategories-B42Re6oJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var education_default = {
	eyebrow: {
		"hinglish": "LEARN / EDUCATION",
		"hi": "जानें / समझें",
		"en": "LEARN / EDUCATION"
	},
	title: {
		"hinglish": "Janiye Safar Suraksha ke baare mein",
		"hi": "जानिए सफर सुरक्षा के बारे में",
		"en": "Learn About Safar Suraksha"
	},
	description: {
		"hinglish": "Chhoti chhoti videos mein, aapke bade sawaalon ke simple jawab.",
		"hi": "छोटी-छोटी वीडियो में, आपके बड़े सवालों के आसान जवाब।",
		"en": "Simple answers to your important questions through short videos."
	},
	categories: [
		{
			"id": "all",
			"label": {
				"hinglish": "All Episodes",
				"hi": "सभी एपिसोड",
				"en": "All Episodes"
			}
		},
		{
			"id": "protection",
			"label": {
				"hinglish": "Protection",
				"hi": "सुरक्षा",
				"en": "Protection"
			}
		},
		{
			"id": "benefits",
			"label": {
				"hinglish": "Benefits",
				"hi": "लाभ",
				"en": "Benefits"
			}
		},
		{
			"id": "claim-process",
			"label": {
				"hinglish": "Claim Process",
				"hi": "क्लेम प्रक्रिया",
				"en": "Claim Process"
			}
		},
		{
			"id": "real-stories",
			"label": {
				"hinglish": "Real Stories",
				"hi": "असली कहानियां",
				"en": "Real Stories"
			}
		}
	],
	videos: [
		{
			"id": "wahano-introduction",
			"category": "protection",
			"episode": 1,
			"duration": "02:15",
			"title": {
				"hinglish": "Wahano kaun hai?",
				"hi": "Wahano कौन है?",
				"en": "What is Wahano?"
			},
			"description": {
				"hinglish": "Aur drivers ke liye kyun bana hai?",
				"hi": "और यह ड्राइवरों के लिए क्यों बनाया गया है?",
				"en": "And why is it designed for drivers?"
			},
			"meta": {
				"hinglish": "Episode 1 • 2 min",
				"hi": "एपिसोड 1 • 2 मिनट",
				"en": "Episode 1 • 2 min"
			},
			"youtubeUrl": "https://www.youtube.com/watch?v=ysz5S6PUM-U",
			"thumbnail": "https://img.youtube.com/vi/ysz5S6PUM-U/hqdefault.jpg"
		},
		{
			"id": "safar-suraksha-explained",
			"category": "protection",
			"episode": 2,
			"duration": "03:10",
			"title": {
				"hinglish": "Safar Suraksha kya hai?",
				"hi": "सफर सुरक्षा क्या है?",
				"en": "What is Safar Suraksha?"
			},
			"description": {
				"hinglish": "Kaise aapki aur aapke parivaar ki zarurat ban sakti hai.",
				"hi": "यह आपके और आपके परिवार के लिए कैसे उपयोगी हो सकती है।",
				"en": "How protection can support you and your family."
			},
			"meta": {
				"hinglish": "Episode 2 • 3 min",
				"hi": "एपिसोड 2 • 3 मिनट",
				"en": "Episode 2 • 3 min"
			},
			"youtubeUrl": "https://www.youtube.com/watch?v=jNQXAC9IVRw",
			"thumbnail": "https://img.youtube.com/vi/jNQXAC9IVRw/hqdefault.jpg"
		},
		{
			"id": "accident-claim-process",
			"category": "claim-process",
			"episode": 3,
			"duration": "02:45",
			"title": {
				"hinglish": "Accident ho jaye toh kya hoga?",
				"hi": "अगर दुर्घटना हो जाए तो क्या होगा?",
				"en": "What happens after an accident?"
			},
			"description": {
				"hinglish": "Claim process ko simple example ke saath samjhein.",
				"hi": "क्लेम प्रक्रिया को आसान उदाहरण के साथ समझें।",
				"en": "Understand the claim process with a simple example."
			},
			"meta": {
				"hinglish": "Episode 3 • 2 min",
				"hi": "एपिसोड 3 • 2 मिनट",
				"en": "Episode 3 • 2 min"
			},
			"youtubeUrl": "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
			"thumbnail": "https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg"
		},
		{
			"id": "plan-benefits",
			"category": "benefits",
			"episode": 4,
			"duration": "03:20",
			"title": {
				"hinglish": "Safar Suraksha mein kya milta hai?",
				"hi": "सफर सुरक्षा में क्या मिलता है?",
				"en": "What benefits does Safar Suraksha offer?"
			},
			"description": {
				"hinglish": "Available protection benefits ko simple language mein samjhein.",
				"hi": "उपलब्ध सुरक्षा लाभों को आसान भाषा में समझें।",
				"en": "Understand the available protection benefits in simple terms."
			},
			"meta": {
				"hinglish": "Episode 4 • 3 min",
				"hi": "एपिसोड 4 • 3 मिनट",
				"en": "Episode 4 • 3 min"
			},
			"youtubeUrl": "https://www.youtube.com/watch?v=M7lc1UVf-VE",
			"thumbnail": "https://img.youtube.com/vi/M7lc1UVf-VE/hqdefault.jpg"
		}
	]
};
var getEducationCategories = async () => {
	return (await apiRequest("/api/education/categories")).categories;
};
var getAdminEducationCategories = async () => {
	return (await apiRequest("/api/admin/education-categories")).categories;
};
var updateEducationCategories = async (categories) => {
	return (await apiRequest("/api/admin/education-categories", {
		method: "PUT",
		body: { categories }
	})).categories;
};
var EDUCATION_CATEGORIES_QUERY_KEY = ["education-categories"];
var FALLBACK_CATEGORIES = education_default.categories.filter((category) => category.id !== "all");
function useEducationCategories() {
	const { data, isPending, error } = useQuery({
		queryKey: EDUCATION_CATEGORIES_QUERY_KEY,
		queryFn: getEducationCategories,
		staleTime: 0,
		retry: 1,
		refetchOnMount: "always",
		refetchOnWindowFocus: true
	});
	(0, import_react.useEffect)(() => {
		if (error) console.error("[education categories] Could not load GET /api/education/categories — showing the default names instead:", error);
	}, [error]);
	return {
		categories: data ?? FALLBACK_CATEGORIES,
		isLoading: isPending
	};
}
//#endregion
export { useEducationCategories as a, updateEducationCategories as i, education_default as n, getAdminEducationCategories as r, EDUCATION_CATEGORIES_QUERY_KEY as t };
