globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { i as toEventHandler, n as defineHandler, o as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"481c-wx4Eq7FC2qKkuBCkxrgSZrw9fkM\"",
		"mtime": "2026-12-16T07:49:45.935Z",
		"size": 18460,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2ac5-ye1OdVGL0hW9/Ce3VQQfxl2Vu1A\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 10949,
		"path": "../public/favicon.ico"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"1ad11-bTmSlN7O8aG/0eJ/cruQez+aSag\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 109841,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2532-P1u486agW3ymimJYHS3VvIiBLK8\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 9522,
		"path": "../public/favicon.svg"
	},
	"/icons.svg": {
		"type": "image/svg+xml",
		"etag": "\"13a7-+Yl6wl4T3p6mAdLxrF2TU9++/No\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 5031,
		"path": "../public/icons.svg"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T07:49:45.935Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/AdminControls-OSW-oaDa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"969-j/Kq8WlIN1vh0n5sX16JKzoGyak\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 2409,
		"path": "../public/assets/AdminControls-OSW-oaDa.js"
	},
	"/assets/AgentAccountsContent-BxkSMaxB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d70-Onm4o4+ym7pdRN2VXrMXStmzBp4\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 7536,
		"path": "../public/assets/AgentAccountsContent-BxkSMaxB.js"
	},
	"/assets/AgentDashboardContent-BrA0ql0B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"107a-GLqWum17LwzSZVOm+wWtrD/km5s\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 4218,
		"path": "../public/assets/AgentDashboardContent-BrA0ql0B.js"
	},
	"/assets/AgentEarningsContent-Co0AnAJt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1400-jcK+LY09YzDYLmxzEJ8PDsHSS7Q\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 5120,
		"path": "../public/assets/AgentEarningsContent-Co0AnAJt.js"
	},
	"/assets/AgentEnquiriesContent-XVikDZaO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-2Mg8WZqubaYaTJNVPZ+TH8WIyQs\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 423,
		"path": "../public/assets/AgentEnquiriesContent-XVikDZaO.js"
	},
	"/assets/AgentForm-DWxAL8sd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24d1-GQontaOH2pAcSbLWTR5MKse/grk\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 9425,
		"path": "../public/assets/AgentForm-DWxAL8sd.js"
	},
	"/assets/AgentLayout-DgRSfGTi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16be-M425aUXNA/Ka3kPTbVuysAEy430\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 5822,
		"path": "../public/assets/AgentLayout-DgRSfGTi.js"
	},
	"/assets/AgentSoldPlansContent-CBONqV3R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a64-Y1N9wl6YOVr0205awPzhEd4q5fI\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 2660,
		"path": "../public/assets/AgentSoldPlansContent-CBONqV3R.js"
	},
	"/assets/CouponForm-Cj35PRHy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158d-4e1tYO3evqPJU91t9FfQiyatpAg\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 5517,
		"path": "../public/assets/CouponForm-Cj35PRHy.js"
	},
	"/assets/EducationVideoForm-Bc4FqwUV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b5-UXEXpPB5gE/cj3w3EvTYpwizqJI\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 9397,
		"path": "../public/assets/EducationVideoForm-Bc4FqwUV.js"
	},
	"/assets/DriverLayout-DZTHgIam.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f67-jncaOkrGWx6zppyv6RpjU5MJQbU\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 3943,
		"path": "../public/assets/DriverLayout-DZTHgIam.js"
	},
	"/assets/EnquiriesContent-Ct4BfCrW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2bf1-9MIwClRwwxDFr8SbbyxmltR9Gdw\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 11249,
		"path": "../public/assets/EnquiriesContent-Ct4BfCrW.js"
	},
	"/assets/FaqForm-BwiKJFRQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1352-zM3txFMQktKWI0fiIRHx7K0XEkk\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 4946,
		"path": "../public/assets/FaqForm-BwiKJFRQ.js"
	},
	"/assets/PartnerDirectory-BGs38KoF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ab9-Tc+JA4q3Cni2WOlqSvBjwy137Ls\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 10937,
		"path": "../public/assets/PartnerDirectory-BGs38KoF.js"
	},
	"/assets/Match-D91REzKG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bdf9-Aw0Q0IH324EFuFBicRpHeE/aOuU\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 48633,
		"path": "../public/assets/Match-D91REzKG.js"
	},
	"/assets/PeriodPicker-Gk_iNM9q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5dc-Ii8YamafQzVhNWg9Lx4a4vdHVY4\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 1500,
		"path": "../public/assets/PeriodPicker-Gk_iNM9q.js"
	},
	"/assets/PartnerReport-CgUEkal9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21e8-2QdONsMnTfkFFIGZH/E5t4Xrx2M\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 8680,
		"path": "../public/assets/PartnerReport-CgUEkal9.js"
	},
	"/assets/SafarSurakshaBottomNav-Cl-9hVNz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102c-w/u+cwuLsMEaC94MmqK71kxvh+Y\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 4140,
		"path": "../public/assets/SafarSurakshaBottomNav-Cl-9hVNz.js"
	},
	"/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png": {
		"type": "image/png",
		"etag": "\"a9ce5-XpzgX8w1zBQrxHBILtbudsW6FEo\"",
		"mtime": "2026-12-16T07:49:45.962Z",
		"size": 695525,
		"path": "../public/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png"
	},
	"/assets/SafarSurakshaHeader-BPFkl9vl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b1-qy9uDf1JjTo54OHuWMRpfmr1en8\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 5297,
		"path": "../public/assets/SafarSurakshaHeader-BPFkl9vl.js"
	},
	"/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"584-3vQgNE5EPotjmAZfHJMx/yL5lvw\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 1412,
		"path": "../public/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js"
	},
	"/assets/SafarSurakshaPlanForm-D8LKBrdk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"490f-sicF9czm4sJRzx+TwM+PRiAQNAk\"",
		"mtime": "2026-12-16T07:49:44.832Z",
		"size": 18703,
		"path": "../public/assets/SafarSurakshaPlanForm-D8LKBrdk.js"
	},
	"/assets/ServiceContent-C3UqGFuA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374e-EnmOMKl3A5XpF1Js+7Cl6/g2Mdk\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 14158,
		"path": "../public/assets/ServiceContent-C3UqGFuA.js"
	},
	"/assets/ServiceSelect-t_B-qkAR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"248-zi/Q25N//m+BLkb4LHcrOGsSOF4\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 584,
		"path": "../public/assets/ServiceSelect-t_B-qkAR.js"
	},
	"/assets/WebsiteEditor-BsTjxw5x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b44-vS+QWUiGLfeohI0JxTFeSlsJnUU\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 11076,
		"path": "../public/assets/WebsiteEditor-BsTjxw5x.js"
	},
	"/assets/_slug-CTlNKoOy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ad0-8mgM8FQLlQn3umAtZtxSvpCiy8c\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 10960,
		"path": "../public/assets/_slug-CTlNKoOy.js"
	},
	"/assets/_slug_.apply-BAOgG9so.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"992b-VQ/nbEb+rdEazRu5dm/oKWOLsSs\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 39211,
		"path": "../public/assets/_slug_.apply-BAOgG9so.js"
	},
	"/assets/about-Bd3dtZmb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a89-T3x8LYVUkRmhLGfycJ8ejJIwQGs\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 10889,
		"path": "../public/assets/about-Bd3dtZmb.js"
	},
	"/assets/accessFormat-BO76tk5Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-J/IXMoixulmmr5YUj6Tbg8n2xwQ\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 184,
		"path": "../public/assets/accessFormat-BO76tk5Y.js"
	},
	"/assets/accounts-CpLL_SQv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-5VeHG/Yl/Phon5e8ZhrzEY/iS1I\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 295,
		"path": "../public/assets/accounts-CpLL_SQv.js"
	},
	"/assets/accounts-kPbDe3n9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"126-R4NPKMKnqGbDcsAmqoe8wfPOkqY\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 294,
		"path": "../public/assets/accounts-kPbDe3n9.js"
	},
	"/assets/admin-DHtsgw3Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2927-t3iA6xS+oZNLIxMGN/mhpQ7ibSI\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 10535,
		"path": "../public/assets/admin-DHtsgw3Q.js"
	},
	"/assets/admin-DZGA1Xp9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ad-hFki5/ywu3JSOlF6YzqqEzNObpU\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 173,
		"path": "../public/assets/admin-DZGA1Xp9.js"
	},
	"/assets/agent-login-infEMoK_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18be-YnC+YyLM9z5D4AeNKd4QUPMTtB0\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 6334,
		"path": "../public/assets/agent-login-infEMoK_.js"
	},
	"/assets/agent-requests-Tn9WUsfY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd6-YQbSB4CvTDgukP+N9+NowyyoPOg\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 8150,
		"path": "../public/assets/agent-requests-Tn9WUsfY.js"
	},
	"/assets/agentPanelService-aeFfAxrD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0-MC6qb/OUvRsO3HfIwhFamOr+fx4\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 736,
		"path": "../public/assets/agentPanelService-aeFfAxrD.js"
	},
	"/assets/agentRequestService-DwLs-Jrj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-DXvQ3KBxqFsTvdCIGuYOi1qkv4c\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 216,
		"path": "../public/assets/agentRequestService-DwLs-Jrj.js"
	},
	"/assets/agentService-B3GBmRvd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21b-yfevBMi6r+tqwOvdVpUn5+dkIp8\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 539,
		"path": "../public/assets/agentService-B3GBmRvd.js"
	},
	"/assets/agents-drraOp-L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-BlAUemq6kwW1C0obW6M/5GamjlI\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 167,
		"path": "../public/assets/agents-drraOp-L.js"
	},
	"/assets/alert-dialog-Br2lLyxg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1355-6TmIFhwKNt+2+O4fZODiDavgm0k\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 4949,
		"path": "../public/assets/alert-dialog-Br2lLyxg.js"
	},
	"/assets/arrow-left-BJ80s0We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-MzJ2/seTy1Jr9W8cRKaq3UVvRBU\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BJ80s0We.js"
	},
	"/assets/arrow-right-DEt92_vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-80CiAEqGetdsMNsaAAkH02lBmJE\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 165,
		"path": "../public/assets/arrow-right-DEt92_vj.js"
	},
	"/assets/arrow-up-right-BAOceg4e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-FfiNH/g9LgNSPWFZ4KG4XktLuuI\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 167,
		"path": "../public/assets/arrow-up-right-BAOceg4e.js"
	},
	"/assets/auth-QBRhj60h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c4-jZ/PbZXsHaZXyAgQmevauKUJL5U\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 452,
		"path": "../public/assets/auth-QBRhj60h.js"
	},
	"/assets/avatar-DPkXpw7h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1371-jv3przK5qdIl778Kfhl47vpaMqw\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 4977,
		"path": "../public/assets/avatar-DPkXpw7h.js"
	},
	"/assets/badge-Dj2nrX9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"305-sARRv1MLqRndCyxI19MpVb/LQ94\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 773,
		"path": "../public/assets/badge-Dj2nrX9T.js"
	},
	"/assets/badge-check-DCnXeSQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-HW+9dHGp3v0ig+Y2NWQ+aLt3tO0\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 316,
		"path": "../public/assets/badge-check-DCnXeSQu.js"
	},
	"/assets/banners-DM6W-asY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-AwDxn9CJLA+tdVHRNlI/AwAmiFo\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 158,
		"path": "../public/assets/banners-DM6W-asY.js"
	},
	"/assets/become-agent-aJAmYoxb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44e1-WKaYdTvAMmnY9fpi2uTMaEcGxC0\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 17633,
		"path": "../public/assets/become-agent-aJAmYoxb.js"
	},
	"/assets/building-2-BUvIvbhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-IQ6OonQisola/2bINaOIIxv6rAQ\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 383,
		"path": "../public/assets/building-2-BUvIvbhn.js"
	},
	"/assets/business-rules-CcuTfxCn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3861-+uWW1c6yzHAaxD0whUlfwDNP+8I\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 14433,
		"path": "../public/assets/business-rules-CcuTfxCn.js"
	},
	"/assets/button-Bv5Wtn56.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7648-r5n6MSANwrWlnVX9tblRNiwWYKA\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 30280,
		"path": "../public/assets/button-Bv5Wtn56.js"
	},
	"/assets/card-D9GaPPZ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76c-s91Be2RxMrqBs6ZHtdp6AV4kcMs\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 1900,
		"path": "../public/assets/card-D9GaPPZ4.js"
	},
	"/assets/categories-DrZRa337.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-KkzmV/C1ZRe92hGK9npTj7l0Rcc\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 3646,
		"path": "../public/assets/categories-DrZRa337.js"
	},
	"/assets/check-CMUWlbBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-ubPw/p8fm43jQLFpd2FA0reEGW8\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 124,
		"path": "../public/assets/check-CMUWlbBh.js"
	},
	"/assets/calendar-clock--bknUZnt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-GL4QjlYbiW/nVLhd1hUjpvJpi9I\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 378,
		"path": "../public/assets/calendar-clock--bknUZnt.js"
	},
	"/assets/chevron-down-BSX6YjEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-VXDX4wpR44z+fgn3FUoU4ZN2F70\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BSX6YjEJ.js"
	},
	"/assets/circle-alert-1s1A09ZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-DALFhyvgAHofHYR/xjHeQRoWLcg\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 250,
		"path": "../public/assets/circle-alert-1s1A09ZL.js"
	},
	"/assets/chevron-right-CnT_PwnV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-DokUeeLjw4yL3KKakOKga7f0XNI\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 130,
		"path": "../public/assets/chevron-right-CnT_PwnV.js"
	},
	"/assets/circle-check-CvfRVS05.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-J36J3VeeTZdUK0ey0P/9PX4bZHA\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 178,
		"path": "../public/assets/circle-check-CvfRVS05.js"
	},
	"/assets/clipboard-list-BLo8LpKv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19b-P6MsznnMlAh04MoyWi5VrPnEzDc\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 411,
		"path": "../public/assets/clipboard-list-BLo8LpKv.js"
	},
	"/assets/circle-question-mark-B_or9MZv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kdmi6oJ2qMmwLG22xkir66cux/4\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 248,
		"path": "../public/assets/circle-question-mark-B_or9MZv.js"
	},
	"/assets/couponService-BoNdB_i6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d5-lmt5cCp/BRabRr9W7kq5+AeO2wc\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 469,
		"path": "../public/assets/couponService-BoNdB_i6.js"
	},
	"/assets/createLucideIcon-DYXLr7lg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-ZXdfFDfCv40CSVKlO/UQ1fBzDaU\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 1195,
		"path": "../public/assets/createLucideIcon-DYXLr7lg.js"
	},
	"/assets/coupon-usage-BPnNkiYQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b4-fduB8J1EF3/iyT2DyNbBKyTNVDc\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 5044,
		"path": "../public/assets/coupon-usage-BPnNkiYQ.js"
	},
	"/assets/coupons-DeMoBaqy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11dd-KCtSa7+rcMSZEAbK2N3VORDO9GQ\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 4573,
		"path": "../public/assets/coupons-DeMoBaqy.js"
	},
	"/assets/dashboard-Ch7pdJM7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-BcEJtYk0lz25UnN8irWQUHUBm9U\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 295,
		"path": "../public/assets/dashboard-Ch7pdJM7.js"
	},
	"/assets/dashboard-DhBPJKbe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43e4-7auaf4aVuq14dgrKBTFa5/CtlMY\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 17380,
		"path": "../public/assets/dashboard-DhBPJKbe.js"
	},
	"/assets/dashboard-XK3bKliD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1366-pwGL+iPR/Mq86ZKYRAc2nWdNC1Q\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 4966,
		"path": "../public/assets/dashboard-XK3bKliD.js"
	},
	"/assets/dashboard-lYDahcLA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-FEmRABXt+FFbfP6Eu1m2GaWNsBM\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 296,
		"path": "../public/assets/dashboard-lYDahcLA.js"
	},
	"/assets/documents-BdrqPGm3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ea-6ccQCgZJBovfbZl+MTpSupvfZDo\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 2026,
		"path": "../public/assets/documents-BdrqPGm3.js"
	},
	"/assets/dist-DHelEWWZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"800d-kF+X57K9ijkHQaf8U8G1IhBNa3I\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 32781,
		"path": "../public/assets/dist-DHelEWWZ.js"
	},
	"/assets/driverRegistrationService-rndHiw8R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112-+XOZoK1qpFQuaE2zTp3BlfBPPVs\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 274,
		"path": "../public/assets/driverRegistrationService-rndHiw8R.js"
	},
	"/assets/driverDocumentService-8ILleXFk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"765-DnJmpFdzYTgrCtMcHs1XWMzHaqg\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 1893,
		"path": "../public/assets/driverDocumentService-8ILleXFk.js"
	},
	"/assets/driverService-BxIMoGAr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-9b3zCDgadxcrOAJ7/6xvf+MkPH8\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 509,
		"path": "../public/assets/driverService-BxIMoGAr.js"
	},
	"/assets/drivers-DcOYG7ka.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142b-h86yFA9Rxu5TxWG2oFk78rKYCaE\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 5163,
		"path": "../public/assets/drivers-DcOYG7ka.js"
	},
	"/assets/dropdown-menu-ChuR9lla.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d400-G0ZeaKo1oplV+jMSvrupdRT2rrU\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 54272,
		"path": "../public/assets/dropdown-menu-ChuR9lla.js"
	},
	"/assets/earnings-CQs2kEez.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-6kSyuvIaItelT1TfOSjQuadGqV0\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 295,
		"path": "../public/assets/earnings-CQs2kEez.js"
	},
	"/assets/earnings-DuPMGg9D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"126-6y0cd4P7TCIT87RcTb+VJx6vV5I\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 294,
		"path": "../public/assets/earnings-DuPMGg9D.js"
	},
	"/assets/edit-B6jfWKtu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"737-tMlPw668ybGW620mBLEVe5MboSo\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 1847,
		"path": "../public/assets/edit-B6jfWKtu.js"
	},
	"/assets/edit-D3_AyKf8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-CCtJ1VKBqFRGgFlgph3HVF89lCg\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 1968,
		"path": "../public/assets/edit-D3_AyKf8.js"
	},
	"/assets/edit-ZI8KrW4-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e09-AOe0nDxqKwE01uq8sLo9aWZnDV4\"",
		"mtime": "2026-12-16T07:49:44.833Z",
		"size": 7689,
		"path": "../public/assets/edit-ZI8KrW4-.js"
	},
	"/assets/edit-aZjzToiE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-sl4zYwgkC9gmXBFA9iikBzOC+Rc\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 2162,
		"path": "../public/assets/edit-aZjzToiE.js"
	},
	"/assets/edit-hYPc0xBM2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fe-uP4IvO+jn7Y73bjsjGFSQMv0p5M\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1790,
		"path": "../public/assets/edit-hYPc0xBM2.js"
	},
	"/assets/edit-mlZsZwFF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"707-P4h4BhPSyzDWbZJ6S8dYo3iBhTw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1799,
		"path": "../public/assets/edit-mlZsZwFF.js"
	},
	"/assets/education-YKM3scIc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129e-0s6n/yksDxgISl+gL+sROfKJyKM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 4766,
		"path": "../public/assets/education-YKM3scIc.js"
	},
	"/assets/educationService-CryxvrOn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-DaXJaG4Cdu5p0vZZqcCSNvA3rGA\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 688,
		"path": "../public/assets/educationService-CryxvrOn.js"
	},
	"/assets/enquiries-CC_MgG_j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c8-JN7E6yVLM5hMuHoha06MTjuoBu0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 456,
		"path": "../public/assets/enquiries-CC_MgG_j.js"
	},
	"/assets/enquiries-CUshd7fc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-CrxicJI1+wUEzBDseQf3P7iLsMs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 296,
		"path": "../public/assets/enquiries-CUshd7fc.js"
	},
	"/assets/enquiries-Cbl7VqhL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-tRHb1AYJzguANmGBreJzVRtWX08\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 295,
		"path": "../public/assets/enquiries-Cbl7VqhL.js"
	},
	"/assets/enquiryService-_t8HL1CO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f0-BlZrStn+J0C018aRVk/xEsI3CWw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1008,
		"path": "../public/assets/enquiryService-_t8HL1CO.js"
	},
	"/assets/external-link-DLZ5FfsR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-46fiQpDF8YVdzTd8euF89hWbPz4\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 251,
		"path": "../public/assets/external-link-DLZ5FfsR.js"
	},
	"/assets/eye-CXxtzH04.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"279-Pfg9k+Iq6kEskdL7ifZ+ic3Nqv8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 633,
		"path": "../public/assets/eye-CXxtzH04.js"
	},
	"/assets/faqService-Ch9n23_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-QQR0YKTXk51muO6X9KKVXOcDVco\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 546,
		"path": "../public/assets/faqService-Ch9n23_i.js"
	},
	"/assets/faqs-DZ8ps005.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127c-dsCMAk+f/wULF5Q1n9eG8ug+wF0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 4732,
		"path": "../public/assets/faqs-DZ8ps005.js"
	},
	"/assets/file-text-DlDnP1qc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-+qVjiBmOV1WYccBC2ymj0gmk+m0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 385,
		"path": "../public/assets/file-text-DlDnP1qc.js"
	},
	"/assets/franchises-CS9ODB7J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-BCSbx4G+p+Y1ApXJ25UgyvEhoPY\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 168,
		"path": "../public/assets/franchises-CS9ODB7J.js"
	},
	"/assets/headset-D-x_xex5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a-VLs0TD9sgBDH12netqoIc98sWl0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 298,
		"path": "../public/assets/headset-D-x_xex5.js"
	},
	"/assets/house-BjurH42r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fb-347/cYa2UhIQH5JYUZFv+u/ZIhI\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 507,
		"path": "../public/assets/house-BjurH42r.js"
	},
	"/assets/history-Dvf-RPTp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ed-IewXjD3e76jIkQNyNP5rZT9oRlY\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 237,
		"path": "../public/assets/history-Dvf-RPTp.js"
	},
	"/assets/image-plus-CwRjcqDw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-JtKXRIBiUBA5huWYKuGhc+YK6c4\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 363,
		"path": "../public/assets/image-plus-CwRjcqDw.js"
	},
	"/assets/image-naKqo6kL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d-yinks1188OHOU7892c0dO3ekQpQ\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 269,
		"path": "../public/assets/image-naKqo6kL.js"
	},
	"/assets/indiaStatesCities-y3534UGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1774-6Buc13YlrBcKZnwG2366qJyKzHg\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 6004,
		"path": "../public/assets/indiaStatesCities-y3534UGx.js"
	},
	"/assets/info-CJkX1ma_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc-GRdYaJlbGJhHlCbQ/hPmvvY/PAw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 204,
		"path": "../public/assets/info-CJkX1ma_.js"
	},
	"/assets/input-BVggMhiz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-gcNOjiHYGOSUnBQZHqn68kx/vso\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 622,
		"path": "../public/assets/input-BVggMhiz.js"
	},
	"/assets/instructions-BcophLoc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-8QbBWOwXH9fF6TwMNQ3Vu8CBAYU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 163,
		"path": "../public/assets/instructions-BcophLoc.js"
	},
	"/assets/jsx-runtime-CFD9_TfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ee-nxGoyVMvPBb0Z+EQGjS+eZtyiWE\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 8430,
		"path": "../public/assets/jsx-runtime-CFD9_TfC.js"
	},
	"/assets/label-DuKbCW4U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e3-cJ+xgSjV4jIFMmZbN0pquicmsbU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 995,
		"path": "../public/assets/label-DuKbCW4U.js"
	},
	"/assets/link-sjYHJGYI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5925-Xq7gdnUtyu6u9voHd2A+D/wnibE\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 22821,
		"path": "../public/assets/link-sjYHJGYI.js"
	},
	"/assets/login-CJVBbxNS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"93d-EWFB3QbdyyE8ErnGlh+DvkGVELs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 2365,
		"path": "../public/assets/login-CJVBbxNS.js"
	},
	"/assets/mail-C1GUw6BU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-Z2Gc8mRnWMz5XtLd3EErNwP6rfQ\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 213,
		"path": "../public/assets/mail-C1GUw6BU.js"
	},
	"/assets/message-square-text-BoS2TnkA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-4znDZSeERIwqhAcVcbN7O8StIrg\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 346,
		"path": "../public/assets/message-square-text-BoS2TnkA.js"
	},
	"/assets/new-055EmFub.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5cd-f4UbKUvFcrVLA8rASR984XKTxJc\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1485,
		"path": "../public/assets/new-055EmFub.js"
	},
	"/assets/new-B9rADle1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"459-Mmc5JsTDMkaEEgE7vgz6trWsIW0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1113,
		"path": "../public/assets/new-B9rADle1.js"
	},
	"/assets/new-LETnmwJ_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1-3ai0OgiT/dh2SyKDuDcOYMd95bs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1249,
		"path": "../public/assets/new-LETnmwJ_.js"
	},
	"/assets/new-isGEjT5H.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42f-LwUFxnmIHNmu/OjpAVBE58nmbyw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1071,
		"path": "../public/assets/new-isGEjT5H.js"
	},
	"/assets/new-lop90OQj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4b3-muAAv4AX+JhIsxDjC0nWyVZSOZY\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1203,
		"path": "../public/assets/new-lop90OQj.js"
	},
	"/assets/partner-commissions-BOmE6p24.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95-ZPc3tqZ9+JfHjpcbqdjdGZdGRe8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 149,
		"path": "../public/assets/partner-commissions-BOmE6p24.js"
	},
	"/assets/index-CCm0HcaO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4779f-5yj7d/kN/I9FMFXhNk5yqNWYsT0\"",
		"mtime": "2026-12-16T07:49:44.825Z",
		"size": 292767,
		"path": "../public/assets/index-CCm0HcaO.js"
	},
	"/assets/partners._id-DGNOepZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-l6wbMjsbK95DFDO/CyqKvMzZif8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 216,
		"path": "../public/assets/partners._id-DGNOepZL.js"
	},
	"/assets/pencil-C0qpxEi4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-CLOvHMkCSJ83cMaVWTsJFyc5EiA\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 276,
		"path": "../public/assets/pencil-C0qpxEi4.js"
	},
	"/assets/period-7-a4qNzH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"33d-mRUNrw/lVUwX3r74teaBPJfqNuQ\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 829,
		"path": "../public/assets/period-7-a4qNzH.js"
	},
	"/assets/phone-CEDSqNDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-BQF/yPz40+H6inXunL3LDsFv/wo\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 322,
		"path": "../public/assets/phone-CEDSqNDN.js"
	},
	"/assets/phone-call-BMxCDRSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-SxApbWOiJhV7AyOMRDSNdfrAuHk\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 423,
		"path": "../public/assets/phone-call-BMxCDRSm.js"
	},
	"/assets/plans-CMTu4V1L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"caf-/tSj7vlM//mNje6C9A65zpDpiZs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 3247,
		"path": "../public/assets/plans-CMTu4V1L.js"
	},
	"/assets/plus-Ct_wQb_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-F5iGGSqoCzqZFxA7a8bh7hLSeYE\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 153,
		"path": "../public/assets/plus-Ct_wQb_i.js"
	},
	"/assets/profile-mAJAUukj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cca-GA1waseerQ9A31sJ/Qn7qitC4Gk\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 3274,
		"path": "../public/assets/profile-mAJAUukj.js"
	},
	"/assets/react-dom-B7QfK7fM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dda-oo6qGDw0iFSFegJgZXq/KapN7vs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 3546,
		"path": "../public/assets/react-dom-B7QfK7fM.js"
	},
	"/assets/refresh-cw-BWOlLr_a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-ZgUjCeJdx6ZzjQsDax7guI2vnTs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-BWOlLr_a.js"
	},
	"/assets/registrations-BbUu1dXu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1128-lRK/LpBa54QvJ9lJ+XiFKdHDBJ8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 4392,
		"path": "../public/assets/registrations-BbUu1dXu.js"
	},
	"/assets/safarSurakshaPlanService-ogidfuBM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f7-zJQyaRBedOn0EZEsu+pnDQGUZBQ\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1015,
		"path": "../public/assets/safarSurakshaPlanService-ogidfuBM.js"
	},
	"/assets/salesPeriod-Bf6ni5Qk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3-AE3CP3V3d40TFZkd4uHLfqpus/g\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 227,
		"path": "../public/assets/salesPeriod-Bf6ni5Qk.js"
	},
	"/assets/privacy-policy-BoUcV8T9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7030-CnHh71hj8tSMPOCL4H451J3slu4\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 28720,
		"path": "../public/assets/privacy-policy-BoUcV8T9.js"
	},
	"/assets/separator-BPnobP5w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c9-jv9pLVKT1p9evxqTGykWN3eI4zM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1481,
		"path": "../public/assets/separator-BPnobP5w.js"
	},
	"/assets/serviceMaster-BocO35L-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"180-0iNO5Hgnrm8Va/2yb+dECsnCJNo\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 384,
		"path": "../public/assets/serviceMaster-BocO35L-.js"
	},
	"/assets/services._slug-DnITREjo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-gYYxjyo+G991iLNz7F5/nncffqM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 323,
		"path": "../public/assets/services._slug-DnITREjo.js"
	},
	"/assets/sheet-CID8wYwK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-iMN6K4qFNpmN82fc4jAbVt9N0Vw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 2503,
		"path": "../public/assets/sheet-CID8wYwK.js"
	},
	"/assets/shield-check-BNZL_jwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-gn6NYrpwhIG+NqQSWfCGftJvXeU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 320,
		"path": "../public/assets/shield-check-BNZL_jwi.js"
	},
	"/assets/services-Dd4MYTcT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dab-PjQfixIQeYXjIL7LhATVnjPYGFM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 11691,
		"path": "../public/assets/services-Dd4MYTcT.js"
	},
	"/assets/skeleton-BV2oHwnb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e5-c9J2vkkrEVW0scawO3TpbDoT1uw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 229,
		"path": "../public/assets/skeleton-BV2oHwnb.js"
	},
	"/assets/sold-plans-DalJSpc9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-HC59BLUewveFUBoxkqVLC8VYFdU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 295,
		"path": "../public/assets/sold-plans-DalJSpc9.js"
	},
	"/assets/sliders-horizontal-DudftzZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-ruXhMPD/5n1i50ivl3HxB24ksxI\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 424,
		"path": "../public/assets/sliders-horizontal-DudftzZF.js"
	},
	"/assets/sold-plans-Nbz9ZF4b.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-0YU2+2niI3tAeis9OIZihrzfrxM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 296,
		"path": "../public/assets/sold-plans-Nbz9ZF4b.js"
	},
	"/assets/styles-CI6jGhIC.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"14a7f-1Ood7Zw4sTyFFQLwNKzylU2bpvA\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 84607,
		"path": "../public/assets/styles-CI6jGhIC.css"
	},
	"/assets/table-CsLwA13q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-irKNILBuQ8Aa4vGBHV/Z3Ge5igs\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1656,
		"path": "../public/assets/table-CsLwA13q.js"
	},
	"/assets/terms-T6VPB--R.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c-jkU9scVBABOY4qw+SbWR3iu1qvU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 156,
		"path": "../public/assets/terms-T6VPB--R.js"
	},
	"/assets/textarea-CIHWqCI9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"208-hu2ZPEokmIeFNuhC2s6wXlCAckU\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 520,
		"path": "../public/assets/textarea-CIHWqCI9.js"
	},
	"/assets/trash-2-BhyaS_MC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-0Hog1bRrP5GFxssUyQ8LbK8/968\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 328,
		"path": "../public/assets/trash-2-BhyaS_MC.js"
	},
	"/assets/upload-CMhcfpE_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a5-cfCdCaDxwI3VNgX2IhnS3yuWRJ8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 4261,
		"path": "../public/assets/upload-CMhcfpE_.js"
	},
	"/assets/useAbout-BD9hXOng.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2b-vutM4cK4fSlwPTfvuCCRtNlFrlk\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 3627,
		"path": "../public/assets/useAbout-BD9hXOng.js"
	},
	"/assets/useEducationCategories-CCl7XhMo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1288-LbHlHOCutYl78C39luEU0xbkSyc\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 4744,
		"path": "../public/assets/useEducationCategories-CCl7XhMo.js"
	},
	"/assets/useMatch-CMR0R8t7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a1-lT6rK2ByNwzZ3X5j+EzWZhC/r0Q\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1185,
		"path": "../public/assets/useMatch-CMR0R8t7.js"
	},
	"/assets/useQuery-B--ZHW0j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2254-TCzBZveX8NgiwKVBSajyc9jDPa0\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 8788,
		"path": "../public/assets/useQuery-B--ZHW0j.js"
	},
	"/assets/useRouter-CmLn4oke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b2-1rs86fiQ0VUrfSq8IlvjUACVhI8\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 690,
		"path": "../public/assets/useRouter-CmLn4oke.js"
	},
	"/assets/user-CK9CjMi6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-gq1YufETMU/7CU9NttbI36noZpk\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 196,
		"path": "../public/assets/user-CK9CjMi6.js"
	},
	"/assets/user-cog-D59TiRZ6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6a6-uE41DCJgIEGvGyoKg0ogflOStHE\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1702,
		"path": "../public/assets/user-cog-D59TiRZ6.js"
	},
	"/assets/userService-DStU8uSV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-3a0bkSBSwa+xLyvU7hfwwHUdiSw\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 373,
		"path": "../public/assets/userService-DStU8uSV.js"
	},
	"/assets/users-D8LgAy9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-T9EdzsZanSOlFIrDuQQdrEQSWJM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 306,
		"path": "../public/assets/users-D8LgAy9T.js"
	},
	"/assets/users-Bw7_Z2Aa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"35f9-IPrfyl24F8+RDSi2aT4BPfhW/7g\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 13817,
		"path": "../public/assets/users-Bw7_Z2Aa.js"
	},
	"/assets/video-ct49Vbun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-gl0jKuIZQq4EsLPlWEn6krDWcrY\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 248,
		"path": "../public/assets/video-ct49Vbun.js"
	},
	"/assets/view-DSaXam7U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"63a-IjMiiPPfMKOR51LbZ6sg9gFhkDM\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 1594,
		"path": "../public/assets/view-DSaXam7U.js"
	},
	"/assets/wahano-safar-suraksha-plans-VwwaJNw9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a3-x5pzAfbLDGlcehjPs38etYkiX0Y\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 6051,
		"path": "../public/assets/wahano-safar-suraksha-plans-VwwaJNw9.js"
	},
	"/assets/wallet-BO2dTMVL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-KsPTctZRTT+2qY2XP2wHYVJVWw4\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 286,
		"path": "../public/assets/wallet-BO2dTMVL.js"
	},
	"/assets/withdraw-requests-BA1EmIQJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22ef-nZue+lBbqbOVlQ+GoWrlK4prR9w\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 8943,
		"path": "../public/assets/withdraw-requests-BA1EmIQJ.js"
	},
	"/assets/x-C8KfLpuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-cEASlw4mm4raLLKkjJZ6V05LYrE\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 154,
		"path": "../public/assets/x-C8KfLpuG.js"
	},
	"/fonts/inter-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"bc80-8R1ym7Ck2DUNLqPQ/AYs9u8tUpg\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 48256,
		"path": "../public/fonts/inter-latin-wght-normal.woff2"
	},
	"/assets/wahano-safar-suraksha-CEfo4-Lp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d36a-+5GUHYHzSR12ebNd1VDVUh1mh90\"",
		"mtime": "2026-12-16T07:49:44.834Z",
		"size": 54122,
		"path": "../public/assets/wahano-safar-suraksha-CEfo4-Lp.js"
	},
	"/fonts/manrope-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"6104-tClRAUxeyhJ0nYekcGyvItxP4IE\"",
		"mtime": "2026-12-16T07:49:45.933Z",
		"size": 24836,
		"path": "../public/fonts/manrope-latin-wght-normal.woff2"
	},
	"/images/wahano-logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"f887-9OcqCsttKHEVSuRoaBCvyNnmJCM\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 63623,
		"path": "../public/images/wahano-logo.jpeg"
	},
	"/logo/logo-wahano.png": {
		"type": "image/png",
		"etag": "\"1f04b-xnDblVSCM//oUXnp6MrWLPSZ7WY\"",
		"mtime": "2026-12-16T07:49:45.933Z",
		"size": 127051,
		"path": "../public/logo/logo-wahano.png"
	},
	"/images/hero/logo-wahano.jpeg": {
		"type": "image/jpeg",
		"etag": "\"d228-myaTQfd9knnkf3SpCbJYE0z5dHU\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 53800,
		"path": "../public/images/hero/logo-wahano.jpeg"
	},
	"/logo/favicon.png": {
		"type": "image/png",
		"etag": "\"1ae59-wo+CZ7gztHIMJVOwpSRJ2/OUEOY\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 110169,
		"path": "../public/logo/favicon.png"
	},
	"/images/sections/night-road-light-trail.webp": {
		"type": "image/webp",
		"etag": "\"6b2a-mZ+Yq5JuSNMRbYIdQPmBaYNX5rU\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 27434,
		"path": "../public/images/sections/night-road-light-trail.webp"
	},
	"/images/vehicles/hatchback.webp": {
		"type": "image/webp",
		"etag": "\"8a94-1j/ESlpiHJaIjiXbZiIFxLIj0l8\"",
		"mtime": "2026-12-16T07:49:45.930Z",
		"size": 35476,
		"path": "../public/images/vehicles/hatchback.webp"
	},
	"/images/hero/vahano-hero-cab.webp": {
		"type": "image/webp",
		"etag": "\"1e754-rzMfxcuVBxX0zpG+J6jwBNqCdgc\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 124756,
		"path": "../public/images/hero/vahano-hero-cab.webp"
	},
	"/images/vehicles/sedan.webp": {
		"type": "image/webp",
		"etag": "\"7dc0-zNi7kqHNWxU5bFKd5XHAwZNwW1M\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 32192,
		"path": "../public/images/vehicles/sedan.webp"
	},
	"/images/vehicles/suv.webp": {
		"type": "image/webp",
		"etag": "\"9d34-OaIY+aLyqOKyuiDHEHFxRMQBcmk\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 40244,
		"path": "../public/images/vehicles/suv.webp"
	},
	"/images/vehicles/tempo.webp": {
		"type": "image/webp",
		"etag": "\"a3c2-YKyIf2DN8OqXR1aVgh7ns3ifpiA\"",
		"mtime": "2026-12-16T07:49:45.934Z",
		"size": 41922,
		"path": "../public/images/vehicles/tempo.webp"
	},
	"/logo/vahano-logo.png": {
		"type": "image/png",
		"etag": "\"7b8c1-6ZzbeREHqnK+nAx+63BiAvtlfCY\"",
		"mtime": "2026-12-16T07:49:45.935Z",
		"size": 506049,
		"path": "../public/logo/vahano-logo.png"
	},
	"/safar-suraksha/images/hero/hero-background.png": {
		"type": "image/png",
		"etag": "\"1eb8c4-STXZ/Sxg78sjQxdcBNSm+dDhosY\"",
		"mtime": "2026-12-16T07:49:45.974Z",
		"size": 2013380,
		"path": "../public/safar-suraksha/images/hero/hero-background.png"
	},
	"/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png": {
		"type": "image/png",
		"etag": "\"1d65ea-JrU2nORIc+UofsD6qsvJR5mPX08\"",
		"mtime": "2026-12-16T07:49:45.974Z",
		"size": 1926634,
		"path": "../public/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png"
	},
	"/safar-suraksha/images/plans/plan-hero.png": {
		"type": "image/png",
		"etag": "\"25a97c-q2MMB6pddW500rFLIzm4aOFdJ2c\"",
		"mtime": "2026-12-16T07:49:45.978Z",
		"size": 2468220,
		"path": "../public/safar-suraksha/images/plans/plan-hero.png"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_rZvDVJ = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_rZvDVJ
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
