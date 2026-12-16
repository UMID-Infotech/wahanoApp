import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaLanguageProvider-mCBvsV-w.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SafarSurakshaLanguageContext = (0, import_react.createContext)(null);
function useSafarSurakshaLanguage() {
	const context = (0, import_react.useContext)(SafarSurakshaLanguageContext);
	if (!context) throw new Error("useSafarSurakshaLanguage must be used inside SafarSurakshaLanguageProvider");
	return context;
}
function useSafarSurakshaText() {
	const { language } = useSafarSurakshaLanguage();
	const getText = (content) => {
		if (!content) return "";
		const text = content[language] ?? content.hinglish ?? content.en ?? content.hi ?? "";
		if (/^get insured$/i.test(text.trim())) return language === "hi" ? "सुरक्षा लें" : "Buy Plan";
		return text.replace(/\bInsurance Plans(?= section| सेक्शन)/gi, language === "hi" ? "वाहनो सफर सुरक्षा प्लान" : "Wahano Safar Suraksha Plans");
	};
	return {
		language,
		getText
	};
}
var languages_default = {
	defaultLanguage: "hinglish",
	storageKey: "wahano-safar-suraksha-language",
	languages: [
		{
			"code": "hinglish",
			"label": "Hinglish",
			"nativeLabel": "Hinglish",
			"shortLabel": "HIN"
		},
		{
			"code": "hi",
			"label": "Hindi",
			"nativeLabel": "हिन्दी",
			"shortLabel": "HI"
		},
		{
			"code": "en",
			"label": "English",
			"nativeLabel": "English",
			"shortLabel": "EN"
		}
	]
};
function isValidLanguage(value) {
	return languages_default.languages.some((language) => language.code === value);
}
function SafarSurakshaLanguageProvider({ children }) {
	const defaultLanguage = languages_default.defaultLanguage;
	const [language, setLanguageState] = (0, import_react.useState)(defaultLanguage);
	(0, import_react.useEffect)(() => {
		try {
			const savedLanguage = localStorage.getItem(languages_default.storageKey) ?? localStorage.getItem("wahano-insurance-language");
			if (isValidLanguage(savedLanguage)) setLanguageState(savedLanguage);
		} catch {}
	}, []);
	const setLanguage = (newLanguage) => {
		setLanguageState(newLanguage);
		try {
			localStorage.setItem(languages_default.storageKey, newLanguage);
		} catch {}
	};
	const value = (0, import_react.useMemo)(() => ({
		language,
		setLanguage
	}), [language]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageContext.Provider, {
		value,
		children
	});
}
//#endregion
export { useSafarSurakshaText as i, languages_default as n, useSafarSurakshaLanguage as r, SafarSurakshaLanguageProvider as t };
