import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAbout-DggoAstF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var about_default = {
	eyebrow: {
		"hinglish": "ABOUT WAHANO PROTECTION",
		"hi": "WAHANO सुरक्षा के बारे में",
		"en": "ABOUT WAHANO PROTECTION"
	},
	title: {
		"hinglish": "Road Par Apki Mehnat. Mushkil Waqt Mein Apka Sahara",
		"hi": "सड़क पर आपका समर्पण। कठिन समय में आपका कवच",
		"en": "Your dedication on the road. Your shield in difficult times"
	},
	description: [{
		"hinglish": "Drivers roz ghanton road par kaam karte hain aur apne parivaar ko support karte hain. Ek unexpected accident medical expenses aur earning par financial pressure create kar sakta hai.",
		"hi": "ड्राइवर हर दिन घंटों सड़क पर काम करते हैं और अपने परिवार को सहारा देते हैं। अचानक हुई दुर्घटना मेडिकल खर्च और कमाई पर आर्थिक दबाव डाल सकती है।",
		"en": "Drivers spend hours on the road every day earning and supporting their families. An unexpected accident can create financial pressure through medical expenses and loss of earning ability."
	}, {
		"hinglish": "Wahano ka aim driver-focused protection ko simple language me samjhana aur digital process ke through easily accessible banana hai.",
		"hi": "Wahano का उद्देश्य ड्राइवर-केंद्रित सुरक्षा को सरल भाषा में समझाना और डिजिटल माध्यम से आसानी से उपलब्ध बनाना है।",
		"en": "Wahano aims to make driver-focused protection easier to understand and accessible through a convenient digital experience."
	}],
	cta: {
		"label": {
			"hinglish": "Protection Plans Explore Karein",
			"hi": "सुरक्षा प्लान देखें",
			"en": "Explore Protection Plans"
		},
		"targetSection": "wahano-safar-suraksha-plans"
	},
	quote: {
		"hinglish": "Aap safar sambhaliye. Unexpected situations ke liye financially prepared rehne me Wahano aapke saath hai.",
		"hi": "आप सफर संभालिए। अप्रत्याशित परिस्थितियों के लिए आर्थिक रूप से तैयार रहने में Wahano आपके साथ है।",
		"en": "You take care of the journey. Wahano helps you stay financially prepared for the unexpected."
	},
	stats: [
		{
			"value": "24×7",
			"label": {
				"hinglish": "Drivers road par",
				"hi": "सड़क पर ड्राइवर",
				"en": "Drivers on the road"
			}
		},
		{
			"value": "100%",
			"label": {
				"hinglish": "Digital-first experience",
				"hi": "डिजिटल-फर्स्ट अनुभव",
				"en": "Digital-first experience"
			}
		},
		{
			"value": "1",
			"label": {
				"hinglish": "Simple protection journey",
				"hi": "सरल सुरक्षा यात्रा",
				"en": "Simple protection journey"
			}
		},
		{
			"value": "1 Place",
			"label": {
				"hinglish": "Protection information",
				"hi": "सुरक्षा की जानकारी",
				"en": "Protection information"
			}
		}
	]
};
var getAbout = async () => {
	return (await apiRequest("/api/about")).about;
};
var getAdminAbout = async () => {
	return (await apiRequest("/api/admin/about")).about;
};
var saveAbout = async (input) => {
	return (await apiRequest("/api/admin/about", {
		method: "PUT",
		body: input
	})).about;
};
var ABOUT_QUERY_KEY = ["about"];
var FALLBACK_ABOUT = about_default;
function useAbout() {
	const { data, isPending, error } = useQuery({
		queryKey: ABOUT_QUERY_KEY,
		queryFn: getAbout,
		staleTime: 0,
		retry: 1,
		refetchOnMount: "always",
		refetchOnWindowFocus: true
	});
	(0, import_react.useEffect)(() => {
		if (error) console.error("[about] Could not load GET /api/about — showing the default content instead:", error);
	}, [error]);
	return {
		about: data ?? FALLBACK_ABOUT,
		isLoading: isPending
	};
}
//#endregion
export { useAbout as i, getAdminAbout as n, saveAbout as r, ABOUT_QUERY_KEY as t };
