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
		"mtime": "2026-12-16T17:40:21.449Z",
		"size": 18460,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2ac5-ye1OdVGL0hW9/Ce3VQQfxl2Vu1A\"",
		"mtime": "2026-12-16T17:40:21.449Z",
		"size": 10949,
		"path": "../public/favicon.ico"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"1ad11-bTmSlN7O8aG/0eJ/cruQez+aSag\"",
		"mtime": "2026-12-16T17:40:21.450Z",
		"size": 109841,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2532-P1u486agW3ymimJYHS3VvIiBLK8\"",
		"mtime": "2026-12-16T17:40:21.451Z",
		"size": 9522,
		"path": "../public/favicon.svg"
	},
	"/icons.svg": {
		"type": "image/svg+xml",
		"etag": "\"13a7-+Yl6wl4T3p6mAdLxrF2TU9++/No\"",
		"mtime": "2026-12-16T17:40:21.453Z",
		"size": 5031,
		"path": "../public/icons.svg"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T17:40:21.451Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/fonts/inter-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"bc80-8R1ym7Ck2DUNLqPQ/AYs9u8tUpg\"",
		"mtime": "2026-12-16T17:40:21.445Z",
		"size": 48256,
		"path": "../public/fonts/inter-latin-wght-normal.woff2"
	},
	"/fonts/manrope-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"6104-tClRAUxeyhJ0nYekcGyvItxP4IE\"",
		"mtime": "2026-12-16T17:40:21.446Z",
		"size": 24836,
		"path": "../public/fonts/manrope-latin-wght-normal.woff2"
	},
	"/images/wahano-logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"f887-9OcqCsttKHEVSuRoaBCvyNnmJCM\"",
		"mtime": "2026-12-16T17:40:21.445Z",
		"size": 63623,
		"path": "../public/images/wahano-logo.jpeg"
	},
	"/logo/favicon.png": {
		"type": "image/png",
		"etag": "\"1ae59-wo+CZ7gztHIMJVOwpSRJ2/OUEOY\"",
		"mtime": "2026-12-16T17:40:21.446Z",
		"size": 110169,
		"path": "../public/logo/favicon.png"
	},
	"/logo/logo-wahano.png": {
		"type": "image/png",
		"etag": "\"1f04b-xnDblVSCM//oUXnp6MrWLPSZ7WY\"",
		"mtime": "2026-12-16T17:40:21.447Z",
		"size": 127051,
		"path": "../public/logo/logo-wahano.png"
	},
	"/assets/AdminControls-OSW-oaDa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"969-j/Kq8WlIN1vh0n5sX16JKzoGyak\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 2409,
		"path": "../public/assets/AdminControls-OSW-oaDa.js"
	},
	"/assets/AgentDashboardContent-k_tRQLTf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10c4-aeLr/Fpb45fIgn3Yu6RW95WLf1A\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 4292,
		"path": "../public/assets/AgentDashboardContent-k_tRQLTf.js"
	},
	"/assets/AgentEarningsContent-BQNRxqd5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e0-cFxVifVn65mi9CGeadlpxjxjVKE\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 5088,
		"path": "../public/assets/AgentEarningsContent-BQNRxqd5.js"
	},
	"/assets/AgentForm-BA0ja46K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24fe-FrtSDk9IOPACL2GYsOPG5x9pAY4\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 9470,
		"path": "../public/assets/AgentForm-BA0ja46K.js"
	},
	"/assets/AgentAccountsContent-Cdddw5O9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d70-Cxl2jaeTie8QdEEUmweAhuvv5A8\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 7536,
		"path": "../public/assets/AgentAccountsContent-Cdddw5O9.js"
	},
	"/assets/AgentLayout-C8S8MMoq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169e-VstTdDk3/Qww/WrANg6UyrKLk/o\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 5790,
		"path": "../public/assets/AgentLayout-C8S8MMoq.js"
	},
	"/assets/AgentSoldPlansContent-Cm4_Q03v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"add-5+jVQ/QTNqAjfXVP/n2uWiZS1f0\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 2781,
		"path": "../public/assets/AgentSoldPlansContent-Cm4_Q03v.js"
	},
	"/assets/CouponForm-BEgl6OWW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2006-OJa5nzAnPzf/NH5oYtmTokaghl4\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 8198,
		"path": "../public/assets/CouponForm-BEgl6OWW.js"
	},
	"/assets/DriverLayout-B-VW8AJU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fe0-apY94lv2N80ISJAghcz9I1AZFJI\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 4064,
		"path": "../public/assets/DriverLayout-B-VW8AJU.js"
	},
	"/assets/EducationVideoForm-DSf4DV09.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b5-h8Vr7a2bTglMht6c++OXR61C8ws\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 9397,
		"path": "../public/assets/EducationVideoForm-DSf4DV09.js"
	},
	"/assets/EnquiriesContent-D95xMng7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2843-4LUEdcl3xjYOIqYiipG0QHS1PME\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 10307,
		"path": "../public/assets/EnquiriesContent-D95xMng7.js"
	},
	"/assets/FaqForm-WTy57uuh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1352-ZghFgKPdhX5PbjjcJlZ48OUrRA8\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 4946,
		"path": "../public/assets/FaqForm-WTy57uuh.js"
	},
	"/logo/vahano-logo.png": {
		"type": "image/png",
		"etag": "\"7b8c1-6ZzbeREHqnK+nAx+63BiAvtlfCY\"",
		"mtime": "2026-12-16T17:40:21.450Z",
		"size": 506049,
		"path": "../public/logo/vahano-logo.png"
	},
	"/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png": {
		"type": "image/png",
		"etag": "\"a9ce5-XpzgX8w1zBQrxHBILtbudsW6FEo\"",
		"mtime": "2026-12-16T17:40:21.453Z",
		"size": 695525,
		"path": "../public/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png"
	},
	"/assets/Match-D91REzKG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bdf9-Aw0Q0IH324EFuFBicRpHeE/aOuU\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 48633,
		"path": "../public/assets/Match-D91REzKG.js"
	},
	"/assets/PartnerDirectory-B2SnuChn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ae8-hMYfgI0ERpijgZu7Sqc6FWaZoTk\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 10984,
		"path": "../public/assets/PartnerDirectory-B2SnuChn.js"
	},
	"/assets/PartnerReport-BIZDoZQY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21f4-kZriKvX9jl6vRxQvb9y0sO5I4g0\"",
		"mtime": "2026-12-16T17:40:19.216Z",
		"size": 8692,
		"path": "../public/assets/PartnerReport-BIZDoZQY.js"
	},
	"/assets/PeriodPicker-Co6JFuBA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5f6-jGtASeaT3rFHQ+X5fn1UwmXY4KE\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 1526,
		"path": "../public/assets/PeriodPicker-Co6JFuBA.js"
	},
	"/assets/SafarSurakshaBottomNav-Cl-9hVNz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102c-w/u+cwuLsMEaC94MmqK71kxvh+Y\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 4140,
		"path": "../public/assets/SafarSurakshaBottomNav-Cl-9hVNz.js"
	},
	"/assets/SafarSurakshaHeader-BPFkl9vl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b1-qy9uDf1JjTo54OHuWMRpfmr1en8\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 5297,
		"path": "../public/assets/SafarSurakshaHeader-BPFkl9vl.js"
	},
	"/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"584-3vQgNE5EPotjmAZfHJMx/yL5lvw\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 1412,
		"path": "../public/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js"
	},
	"/assets/SafarSurakshaPlanForm-D8LKBrdk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"490f-sicF9czm4sJRzx+TwM+PRiAQNAk\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 18703,
		"path": "../public/assets/SafarSurakshaPlanForm-D8LKBrdk.js"
	},
	"/assets/ServiceContent-C1oHeOdI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374e-rggmS/SACTjbINBUW2kD2w/Y3Q4\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 14158,
		"path": "../public/assets/ServiceContent-C1oHeOdI.js"
	},
	"/assets/ServiceSelect-t_B-qkAR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"248-zi/Q25N//m+BLkb4LHcrOGsSOF4\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 584,
		"path": "../public/assets/ServiceSelect-t_B-qkAR.js"
	},
	"/assets/VerificationDetails-Disa8MuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-9kCkhj7fbd03jIHFNpF3d/OOguA\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 2162,
		"path": "../public/assets/VerificationDetails-Disa8MuG.js"
	},
	"/assets/Wallet-DWYtSHuE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25da-wzqV/XClkQ56ssySMF2OSj4E3lg\"",
		"mtime": "2026-12-16T17:40:19.217Z",
		"size": 9690,
		"path": "../public/assets/Wallet-DWYtSHuE.js"
	},
	"/assets/_slug-BSmd3mra.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29f8-udHcD6LnxN7owW11DQFHlRLr2Og\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 10744,
		"path": "../public/assets/_slug-BSmd3mra.js"
	},
	"/assets/WebsiteEditor-CWE5meAM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b44-h4zMnNbI+JoffRozH6FEf/J3cew\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 11076,
		"path": "../public/assets/WebsiteEditor-CWE5meAM.js"
	},
	"/assets/_slug_.apply-cROaifNt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a161-K1sjUMQpcj7fF5ki0rFvpnkfFWo\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 41313,
		"path": "../public/assets/_slug_.apply-cROaifNt.js"
	},
	"/assets/accessFormat-BO76tk5Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-J/IXMoixulmmr5YUj6Tbg8n2xwQ\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 184,
		"path": "../public/assets/accessFormat-BO76tk5Y.js"
	},
	"/assets/about-BFIy04ux.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a89-M8+Qh+Y/NyqIeGCwo5tD+wPVJbc\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 10889,
		"path": "../public/assets/about-BFIy04ux.js"
	},
	"/assets/accounts-Bi6v8tQV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-7tjLBCBT0BctfuXU9BdyLc8sOQg\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 300,
		"path": "../public/assets/accounts-Bi6v8tQV.js"
	},
	"/assets/admin-B0a2k8lY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2951-aiTh+IT1RwJOXUaqgtpp319b7o0\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 10577,
		"path": "../public/assets/admin-B0a2k8lY.js"
	},
	"/assets/accounts-DxvbidI1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-NEdM2KooRxBK9HZ6TwdUpsTQR20\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 301,
		"path": "../public/assets/accounts-DxvbidI1.js"
	},
	"/assets/admin-bPG9nRpj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ad-pALf6fJpkPuAzUNcfAja+04nlEw\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 173,
		"path": "../public/assets/admin-bPG9nRpj.js"
	},
	"/assets/agent-login-DE042uvv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189e-GgZROb7GpEYGiCh2bAwsE/4Au1c\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 6302,
		"path": "../public/assets/agent-login-DE042uvv.js"
	},
	"/assets/agent-requests-Do-YPTc1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd6-qNTzly2rT+sEAkMKeMUbFRvkNLo\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 8150,
		"path": "../public/assets/agent-requests-Do-YPTc1.js"
	},
	"/assets/agentPanelService-DqH4Uv5U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0-9B29g3ppfNLiXvJEG/gghDBQ248\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 736,
		"path": "../public/assets/agentPanelService-DqH4Uv5U.js"
	},
	"/assets/agentRequestService-Cli0IDiR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-GYGJQOUNwDpDeOkP4Gulzeqsje8\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 216,
		"path": "../public/assets/agentRequestService-Cli0IDiR.js"
	},
	"/assets/agentService-BpopPjlN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21b-jKj2JwZSg8comuTpfhBSlUrUWCI\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 539,
		"path": "../public/assets/agentService-BpopPjlN.js"
	},
	"/assets/alert-dialog-Br2lLyxg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1355-6TmIFhwKNt+2+O4fZODiDavgm0k\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 4949,
		"path": "../public/assets/alert-dialog-Br2lLyxg.js"
	},
	"/assets/agents-DCnj3pEQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-LAVPAZfSPB7ODJHoaJLcGMMG0Yo\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 167,
		"path": "../public/assets/agents-DCnj3pEQ.js"
	},
	"/assets/arrow-left-BJ80s0We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-MzJ2/seTy1Jr9W8cRKaq3UVvRBU\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BJ80s0We.js"
	},
	"/assets/arrow-right-DEt92_vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-80CiAEqGetdsMNsaAAkH02lBmJE\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 165,
		"path": "../public/assets/arrow-right-DEt92_vj.js"
	},
	"/assets/arrow-up-right-BAOceg4e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-FfiNH/g9LgNSPWFZ4KG4XktLuuI\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 167,
		"path": "../public/assets/arrow-up-right-BAOceg4e.js"
	},
	"/assets/avatar-BVI6gxy0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1351-g30c7pF9k4KZSizODtaKfNTAMcc\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 4945,
		"path": "../public/assets/avatar-BVI6gxy0.js"
	},
	"/assets/badge-Dj2nrX9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"305-sARRv1MLqRndCyxI19MpVb/LQ94\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 773,
		"path": "../public/assets/badge-Dj2nrX9T.js"
	},
	"/assets/badge-check-DCnXeSQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-HW+9dHGp3v0ig+Y2NWQ+aLt3tO0\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 316,
		"path": "../public/assets/badge-check-DCnXeSQu.js"
	},
	"/assets/banners-BVTN3l-q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-JPWrNzbauAcNAVaGVjdHUGSgbSg\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 158,
		"path": "../public/assets/banners-BVTN3l-q.js"
	},
	"/assets/become-agent-8JwejzYv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44e1-fgzq8pzd1w54yUeTBL6nkzE3VXs\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 17633,
		"path": "../public/assets/become-agent-8JwejzYv.js"
	},
	"/assets/building-2-BUvIvbhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-IQ6OonQisola/2bINaOIIxv6rAQ\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 383,
		"path": "../public/assets/building-2-BUvIvbhn.js"
	},
	"/assets/business-rules-BbBToNgN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3861-J/mdlpWs34rGqcLQr+3hfXyEk9U\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 14433,
		"path": "../public/assets/business-rules-BbBToNgN.js"
	},
	"/assets/calendar-clock--bknUZnt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-GL4QjlYbiW/nVLhd1hUjpvJpi9I\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 378,
		"path": "../public/assets/calendar-clock--bknUZnt.js"
	},
	"/assets/card-D9GaPPZ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76c-s91Be2RxMrqBs6ZHtdp6AV4kcMs\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 1900,
		"path": "../public/assets/card-D9GaPPZ4.js"
	},
	"/assets/categories-4C4s4jGU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-KJnBW/n/vIUTvmCwTV68ZR8TAHQ\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 3646,
		"path": "../public/assets/categories-4C4s4jGU.js"
	},
	"/assets/check-CMUWlbBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-ubPw/p8fm43jQLFpd2FA0reEGW8\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 124,
		"path": "../public/assets/check-CMUWlbBh.js"
	},
	"/assets/chevron-down-BSX6YjEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-VXDX4wpR44z+fgn3FUoU4ZN2F70\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BSX6YjEJ.js"
	},
	"/assets/chevron-right-CnT_PwnV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-DokUeeLjw4yL3KKakOKga7f0XNI\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 130,
		"path": "../public/assets/chevron-right-CnT_PwnV.js"
	},
	"/assets/circle-alert-1s1A09ZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-DALFhyvgAHofHYR/xjHeQRoWLcg\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 250,
		"path": "../public/assets/circle-alert-1s1A09ZL.js"
	},
	"/assets/circle-check-CvfRVS05.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-J36J3VeeTZdUK0ey0P/9PX4bZHA\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 178,
		"path": "../public/assets/circle-check-CvfRVS05.js"
	},
	"/assets/button-Bv5Wtn56.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7648-r5n6MSANwrWlnVX9tblRNiwWYKA\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 30280,
		"path": "../public/assets/button-Bv5Wtn56.js"
	},
	"/assets/circle-question-mark-B_or9MZv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kdmi6oJ2qMmwLG22xkir66cux/4\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 248,
		"path": "../public/assets/circle-question-mark-B_or9MZv.js"
	},
	"/assets/clipboard-list-BLo8LpKv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19b-P6MsznnMlAh04MoyWi5VrPnEzDc\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 411,
		"path": "../public/assets/clipboard-list-BLo8LpKv.js"
	},
	"/assets/coupon-usage-_8qplLV7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1327-z4pZKTv3UhkL+Q+p4bFkvMOyg4A\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 4903,
		"path": "../public/assets/coupon-usage-_8qplLV7.js"
	},
	"/assets/couponService-C4gXIBqL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d5-u25w+gyiZw6do6IrOd0CH1iBIOQ\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 469,
		"path": "../public/assets/couponService-C4gXIBqL.js"
	},
	"/assets/createLucideIcon-DYXLr7lg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-ZXdfFDfCv40CSVKlO/UQ1fBzDaU\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1195,
		"path": "../public/assets/createLucideIcon-DYXLr7lg.js"
	},
	"/assets/coupons-D873AZvc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20cc-eLqd18I2FexfBHaNAZVIXGXSWLs\"",
		"mtime": "2026-12-16T17:40:19.218Z",
		"size": 8396,
		"path": "../public/assets/coupons-D873AZvc.js"
	},
	"/assets/dashboard-B0J34e2l.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-eVLnH6f5PbHyiR87k3XKgwVLnGI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 301,
		"path": "../public/assets/dashboard-B0J34e2l.js"
	},
	"/assets/dashboard-B7gbOdMk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1366-GCtAjFyQ+j/ENMmKnd73GMaoo0w\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 4966,
		"path": "../public/assets/dashboard-B7gbOdMk.js"
	},
	"/assets/dashboard-X6R8Oh4E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43d7-FTla46LW6gp8W0BD7AvZEIvvEX8\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 17367,
		"path": "../public/assets/dashboard-X6R8Oh4E.js"
	},
	"/assets/dist-DHelEWWZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"800d-kF+X57K9ijkHQaf8U8G1IhBNa3I\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 32781,
		"path": "../public/assets/dist-DHelEWWZ.js"
	},
	"/assets/dashboard-eF3P5b9N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-6q+nQdWpFShDFrg4tSeBz/GJVOw\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 302,
		"path": "../public/assets/dashboard-eF3P5b9N.js"
	},
	"/assets/documents-CZRF0nFS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7e5-Llz0ITG3Mpo1eIjo6BySJ1yS6eo\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 2021,
		"path": "../public/assets/documents-CZRF0nFS.js"
	},
	"/assets/download-B_dvFgB9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-s6Vgg1gYr4a3WcaLN0FN/jI5vkM\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 232,
		"path": "../public/assets/download-B_dvFgB9.js"
	},
	"/assets/driver-directory-B7EZObNo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2414-jkQvZcNRkhzFb3icWHl1Wh6T1FM\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 9236,
		"path": "../public/assets/driver-directory-B7EZObNo.js"
	},
	"/assets/driverService-C0buXASy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-OHoENRvMs13j5q4lwosMgd4hFnc\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 509,
		"path": "../public/assets/driverService-C0buXASy.js"
	},
	"/assets/driverDocumentService-DA51rBvx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b6-4RzmEsPgnvhSO17SxZ8IMFMbhaI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1718,
		"path": "../public/assets/driverDocumentService-DA51rBvx.js"
	},
	"/assets/driverRegistrationService-DdIYpGW3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112-UaG2EregRpykwDrTP5XNrgqjrcQ\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 274,
		"path": "../public/assets/driverRegistrationService-DdIYpGW3.js"
	},
	"/assets/dropdown-menu-ChuR9lla.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d400-G0ZeaKo1oplV+jMSvrupdRT2rrU\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 54272,
		"path": "../public/assets/dropdown-menu-ChuR9lla.js"
	},
	"/assets/earnings-CFPAXxOP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-MXyClrgBtJhzFmuJPCw3j2akhBw\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 300,
		"path": "../public/assets/earnings-CFPAXxOP.js"
	},
	"/assets/drivers-DJVKPKCH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b38-1x1H9V9O+tUw/iaTbxfjOrEKoLU\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 11064,
		"path": "../public/assets/drivers-DJVKPKCH.js"
	},
	"/assets/earnings-Dr9FO94q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-Cuq5dcjPiSQF3qSz92e8GHSGUgw\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 301,
		"path": "../public/assets/earnings-Dr9FO94q.js"
	},
	"/assets/edit-BLhpLfaI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1de9-8bwUB/PkDXIpituD/Qzn2wKv9uE\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 7657,
		"path": "../public/assets/edit-BLhpLfaI.js"
	},
	"/assets/edit-CP3U2nGk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fe-T5DcE4kmp/l7Bs/vOfbXW8QTxuo\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1790,
		"path": "../public/assets/edit-CP3U2nGk.js"
	},
	"/assets/edit-CQVRhzNl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-8IvtdKcdMZltZQKUCjTRj2G7LNQ\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1968,
		"path": "../public/assets/edit-CQVRhzNl.js"
	},
	"/assets/edit-D_NKs2vP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"737-HzIOHPp+6CPY/kOF3Cpm88Uwlxs\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1847,
		"path": "../public/assets/edit-D_NKs2vP.js"
	},
	"/assets/edit-DzMgoFdq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"707-jL5CujcnJlxWPRjSR+v54dpauqI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 1799,
		"path": "../public/assets/edit-DzMgoFdq.js"
	},
	"/assets/edit-kPNtIXVd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-PHHViYS+3U/bhvStDtNBF8Y2CU8\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 2162,
		"path": "../public/assets/edit-kPNtIXVd.js"
	},
	"/assets/education-DqQBGpqd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129e-IiqOSi772IdY6cc3GeyRFaRnUYI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 4766,
		"path": "../public/assets/education-DqQBGpqd.js"
	},
	"/assets/educationService-DrjsPBRZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-h9yxAREA9ltvLjl9jgSshMC+Hgk\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 688,
		"path": "../public/assets/educationService-DrjsPBRZ.js"
	},
	"/assets/enquiries-Bd_J9QaT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-fk/9cGrJILiHfRBqaslFnJU5Ruo\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 297,
		"path": "../public/assets/enquiries-Bd_J9QaT.js"
	},
	"/assets/enquiries-DakMxT8b.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-ihNQoF4SZzpTfzJznhhVjzhAGXI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 296,
		"path": "../public/assets/enquiries-DakMxT8b.js"
	},
	"/assets/enquiries-DIjBPrNw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52-LR62d8P0myOJg6io0IcY7bVcEeA\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 82,
		"path": "../public/assets/enquiries-DIjBPrNw.js"
	},
	"/assets/external-link-DLZ5FfsR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-46fiQpDF8YVdzTd8euF89hWbPz4\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 251,
		"path": "../public/assets/external-link-DLZ5FfsR.js"
	},
	"/assets/enquiryService-C3iFRBu7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ad-RugMZDr8zmx/qDxwzVxWZhxWvQc\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 941,
		"path": "../public/assets/enquiryService-C3iFRBu7.js"
	},
	"/assets/eye-CXxtzH04.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"279-Pfg9k+Iq6kEskdL7ifZ+ic3Nqv8\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 633,
		"path": "../public/assets/eye-CXxtzH04.js"
	},
	"/assets/faqs-opqm8lQm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127c-syha8ddaljLzLn8bGxrmUTjvRdY\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 4732,
		"path": "../public/assets/faqs-opqm8lQm.js"
	},
	"/assets/faqService-B10qJ3tv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-JilHo7rcUvxHL6LLiGPd4Z3j7xg\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 546,
		"path": "../public/assets/faqService-B10qJ3tv.js"
	},
	"/assets/file-text-DlDnP1qc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-+qVjiBmOV1WYccBC2ymj0gmk+m0\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 385,
		"path": "../public/assets/file-text-DlDnP1qc.js"
	},
	"/assets/franchises-2Pilbiyw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-ip9SdO52ZwzW9/1O37+nluF+HdU\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 168,
		"path": "../public/assets/franchises-2Pilbiyw.js"
	},
	"/assets/headset-D-x_xex5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a-VLs0TD9sgBDH12netqoIc98sWl0\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 298,
		"path": "../public/assets/headset-D-x_xex5.js"
	},
	"/assets/house-BjurH42r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fb-347/cYa2UhIQH5JYUZFv+u/ZIhI\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 507,
		"path": "../public/assets/house-BjurH42r.js"
	},
	"/assets/image-naKqo6kL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d-yinks1188OHOU7892c0dO3ekQpQ\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 269,
		"path": "../public/assets/image-naKqo6kL.js"
	},
	"/assets/image-plus-CwRjcqDw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-JtKXRIBiUBA5huWYKuGhc+YK6c4\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 363,
		"path": "../public/assets/image-plus-CwRjcqDw.js"
	},
	"/assets/history-Dvf-RPTp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ed-IewXjD3e76jIkQNyNP5rZT9oRlY\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 237,
		"path": "../public/assets/history-Dvf-RPTp.js"
	},
	"/assets/indiaStatesCities-y3534UGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1774-6Buc13YlrBcKZnwG2366qJyKzHg\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 6004,
		"path": "../public/assets/indiaStatesCities-y3534UGx.js"
	},
	"/assets/index-u4R0HV53.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"47ee3-6q+odqOTTNUxBrt9QVHxODsxSks\"",
		"mtime": "2026-12-16T17:40:19.213Z",
		"size": 294627,
		"path": "../public/assets/index-u4R0HV53.js"
	},
	"/assets/info-CJkX1ma_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc-GRdYaJlbGJhHlCbQ/hPmvvY/PAw\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 204,
		"path": "../public/assets/info-CJkX1ma_.js"
	},
	"/assets/input-BVggMhiz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-gcNOjiHYGOSUnBQZHqn68kx/vso\"",
		"mtime": "2026-12-16T17:40:19.219Z",
		"size": 622,
		"path": "../public/assets/input-BVggMhiz.js"
	},
	"/assets/instructions-DxJHgiKu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-oNdIOrowgV5FFRpNC8U8Thfnb3A\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 163,
		"path": "../public/assets/instructions-DxJHgiKu.js"
	},
	"/assets/jsx-runtime-CFD9_TfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ee-nxGoyVMvPBb0Z+EQGjS+eZtyiWE\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 8430,
		"path": "../public/assets/jsx-runtime-CFD9_TfC.js"
	},
	"/assets/label-DuKbCW4U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e3-cJ+xgSjV4jIFMmZbN0pquicmsbU\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 995,
		"path": "../public/assets/label-DuKbCW4U.js"
	},
	"/assets/link-sjYHJGYI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5925-Xq7gdnUtyu6u9voHd2A+D/wnibE\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 22821,
		"path": "../public/assets/link-sjYHJGYI.js"
	},
	"/assets/login-fsa-NoOe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91d-F03nZ+72haPbv4ooH3h+/RnEDkg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 2333,
		"path": "../public/assets/login-fsa-NoOe.js"
	},
	"/assets/mail-C1GUw6BU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-Z2Gc8mRnWMz5XtLd3EErNwP6rfQ\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 213,
		"path": "../public/assets/mail-C1GUw6BU.js"
	},
	"/assets/message-square-text-BoS2TnkA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-4znDZSeERIwqhAcVcbN7O8StIrg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 346,
		"path": "../public/assets/message-square-text-BoS2TnkA.js"
	},
	"/assets/new-BDXKrgJl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5cd-ZmxsFiIGRJi/StGd8l35OTC2Wvg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1485,
		"path": "../public/assets/new-BDXKrgJl.js"
	},
	"/assets/new-BSak8FcB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42c-pbAmOtlJLK2JGnvtknHg2/XGHjc\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1068,
		"path": "../public/assets/new-BSak8FcB.js"
	},
	"/assets/new-BoAibOCT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"459-u9j7pYqEHPBJU6TW9mekN/GNry8\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1113,
		"path": "../public/assets/new-BoAibOCT.js"
	},
	"/assets/new-DnUh6Zyx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4b3-M9QT+UKxnq9SnU43pvu7UUpMfkk\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1203,
		"path": "../public/assets/new-DnUh6Zyx.js"
	},
	"/assets/new-CL3mwufM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1-yiq98CSICfJqYgYdQ+ODUaxTQDo\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1249,
		"path": "../public/assets/new-CL3mwufM.js"
	},
	"/assets/partner-commissions-BpeBmu7D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95-RptLLBI+zSUbFODnt17eQ3RIHBg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 149,
		"path": "../public/assets/partner-commissions-BpeBmu7D.js"
	},
	"/assets/partners._id-Cj5TRnqM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-mQAboE1ms7Nzsrno/9ymv4IzL1A\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 216,
		"path": "../public/assets/partners._id-Cj5TRnqM.js"
	},
	"/assets/pencil-C0qpxEi4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-CLOvHMkCSJ83cMaVWTsJFyc5EiA\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 276,
		"path": "../public/assets/pencil-C0qpxEi4.js"
	},
	"/assets/period-DFz2Kq0f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3af-eILjw4/mjh8jMFqONz14RzPnH8s\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 943,
		"path": "../public/assets/period-DFz2Kq0f.js"
	},
	"/assets/phone-CEDSqNDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-BQF/yPz40+H6inXunL3LDsFv/wo\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 322,
		"path": "../public/assets/phone-CEDSqNDN.js"
	},
	"/assets/phone-call-BMxCDRSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-SxApbWOiJhV7AyOMRDSNdfrAuHk\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 423,
		"path": "../public/assets/phone-call-BMxCDRSm.js"
	},
	"/assets/plus-Ct_wQb_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-F5iGGSqoCzqZFxA7a8bh7hLSeYE\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 153,
		"path": "../public/assets/plus-Ct_wQb_i.js"
	},
	"/assets/profile-mAJAUukj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cca-GA1waseerQ9A31sJ/Qn7qitC4Gk\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 3274,
		"path": "../public/assets/profile-mAJAUukj.js"
	},
	"/assets/privacy-policy-BoUcV8T9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7030-CnHh71hj8tSMPOCL4H451J3slu4\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 28720,
		"path": "../public/assets/privacy-policy-BoUcV8T9.js"
	},
	"/assets/purchases-Cw1bJTu3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"508-yutbygg2SzKwaxJG6cvdg7JORr8\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1288,
		"path": "../public/assets/purchases-Cw1bJTu3.js"
	},
	"/assets/react-dom-B7QfK7fM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dda-oo6qGDw0iFSFegJgZXq/KapN7vs\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 3546,
		"path": "../public/assets/react-dom-B7QfK7fM.js"
	},
	"/assets/plans-DyTAfieV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"caf-RRA1NWv/p6YlfcKFu0q11xhgR5M\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 3247,
		"path": "../public/assets/plans-DyTAfieV.js"
	},
	"/assets/refresh-cw-BWOlLr_a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-ZgUjCeJdx6ZzjQsDax7guI2vnTs\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-BWOlLr_a.js"
	},
	"/assets/registrations-y5BbJ9XA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1128-0QglplJ0WOeeQlVPQyFUnAHuILg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 4392,
		"path": "../public/assets/registrations-y5BbJ9XA.js"
	},
	"/assets/safarSurakshaPlanService-Bkwu98_b.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f7-LOv+P9yZImrV41h18R2h6AJUlBU\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1015,
		"path": "../public/assets/safarSurakshaPlanService-Bkwu98_b.js"
	},
	"/assets/salesPeriod-C9CDFZTo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77d-2XZhkZ38Tcbwxv+3HYRd6lOnsQQ\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1917,
		"path": "../public/assets/salesPeriod-C9CDFZTo.js"
	},
	"/assets/separator-BPnobP5w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c9-jv9pLVKT1p9evxqTGykWN3eI4zM\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1481,
		"path": "../public/assets/separator-BPnobP5w.js"
	},
	"/assets/serviceMaster-BonKXLUe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"180-rbv/Abeu82DGl43SPyVGcp5IBzg\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 384,
		"path": "../public/assets/serviceMaster-BonKXLUe.js"
	},
	"/assets/services._slug-NQCRmlz4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-Gz3wgkT3tBVyA/89asN8baqLY+A\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 323,
		"path": "../public/assets/services._slug-NQCRmlz4.js"
	},
	"/assets/services-D3vF9iWj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dab-Fm/8N/xxFg7VNyyHeeZdaAwORAk\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 11691,
		"path": "../public/assets/services-D3vF9iWj.js"
	},
	"/assets/sheet-CID8wYwK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-iMN6K4qFNpmN82fc4jAbVt9N0Vw\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 2503,
		"path": "../public/assets/sheet-CID8wYwK.js"
	},
	"/assets/shield-check-BNZL_jwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-gn6NYrpwhIG+NqQSWfCGftJvXeU\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 320,
		"path": "../public/assets/shield-check-BNZL_jwi.js"
	},
	"/assets/skeleton-BV2oHwnb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e5-c9J2vkkrEVW0scawO3TpbDoT1uw\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 229,
		"path": "../public/assets/skeleton-BV2oHwnb.js"
	},
	"/assets/sliders-horizontal-DudftzZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-ruXhMPD/5n1i50ivl3HxB24ksxI\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 424,
		"path": "../public/assets/sliders-horizontal-DudftzZF.js"
	},
	"/assets/sold-plans-D1Cw18eU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-hjd4pSkfKLXp3mCfyD6j3IqYWJM\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 301,
		"path": "../public/assets/sold-plans-D1Cw18eU.js"
	},
	"/assets/sold-plans-DnYxbs1x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-g1Mbk6AWI0+pyT6vuFRmIwnVzTE\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 302,
		"path": "../public/assets/sold-plans-DnYxbs1x.js"
	},
	"/assets/table-CsLwA13q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-irKNILBuQ8Aa4vGBHV/Z3Ge5igs\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1656,
		"path": "../public/assets/table-CsLwA13q.js"
	},
	"/assets/terms-COxTUTRS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c-StmcgVPD81P46/rDxDPjxtkzsXo\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 156,
		"path": "../public/assets/terms-COxTUTRS.js"
	},
	"/assets/styles-XcprUnwf.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"14f97-CeJ7cWXr9GJ/UhyxFWpv0RbNyiI\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 85911,
		"path": "../public/assets/styles-XcprUnwf.css"
	},
	"/assets/textarea-CIHWqCI9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"208-hu2ZPEokmIeFNuhC2s6wXlCAckU\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 520,
		"path": "../public/assets/textarea-CIHWqCI9.js"
	},
	"/assets/trash-2-BhyaS_MC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-0Hog1bRrP5GFxssUyQ8LbK8/968\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 328,
		"path": "../public/assets/trash-2-BhyaS_MC.js"
	},
	"/assets/upload-jlkvJrDc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a5-IyLR2OADBU9x0O+Qd2bGr+hF1Ok\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 4261,
		"path": "../public/assets/upload-jlkvJrDc.js"
	},
	"/assets/useAbout-DEdSNqCM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2b-LCqoMBqO4Z8J7YE3ORBHAoRexPQ\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 3627,
		"path": "../public/assets/useAbout-DEdSNqCM.js"
	},
	"/assets/useMatch-CMR0R8t7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a1-lT6rK2ByNwzZ3X5j+EzWZhC/r0Q\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 1185,
		"path": "../public/assets/useMatch-CMR0R8t7.js"
	},
	"/assets/useEducationCategories-BYqQ-ER4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1288-K6aW/B/XFgHuVDQpE5aWVx/xxBI\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 4744,
		"path": "../public/assets/useEducationCategories-BYqQ-ER4.js"
	},
	"/assets/useQuery-DZNZuaR0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2254-WosvC78Zwj9yJyAZ8iZ2Ei1HpMs\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 8788,
		"path": "../public/assets/useQuery-DZNZuaR0.js"
	},
	"/assets/useRouter-CmLn4oke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b2-1rs86fiQ0VUrfSq8IlvjUACVhI8\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 690,
		"path": "../public/assets/useRouter-CmLn4oke.js"
	},
	"/assets/user-CK9CjMi6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-gq1YufETMU/7CU9NttbI36noZpk\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 196,
		"path": "../public/assets/user-CK9CjMi6.js"
	},
	"/assets/userService-i2tgHkcG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-yeLgW2PYgiXYXYo49e1gW+Vn+7A\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 373,
		"path": "../public/assets/userService-i2tgHkcG.js"
	},
	"/assets/users-B7QMWhZt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"364a-7YfSG3Ze/DYt2Uv3CfiIZDF6Z0c\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 13898,
		"path": "../public/assets/users-B7QMWhZt.js"
	},
	"/assets/users-D8LgAy9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-T9EdzsZanSOlFIrDuQQdrEQSWJM\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 306,
		"path": "../public/assets/users-D8LgAy9T.js"
	},
	"/assets/verification-DK4qF7jC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d37-OKl6KResrXJoniwJXjXAmwLxmQs\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 3383,
		"path": "../public/assets/verification-DK4qF7jC.js"
	},
	"/assets/video-ct49Vbun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-gl0jKuIZQq4EsLPlWEn6krDWcrY\"",
		"mtime": "2026-12-16T17:40:19.220Z",
		"size": 248,
		"path": "../public/assets/video-ct49Vbun.js"
	},
	"/assets/view-DBtHg9fB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"63a-461vpoagDEfldOFTRipbRAkwYZM\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 1594,
		"path": "../public/assets/view-DBtHg9fB.js"
	},
	"/assets/wahano-safar-suraksha-plans-45O0A31Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a3-F1JJP8NWkxZ8EvQ4FbGNsjsjmo4\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 6051,
		"path": "../public/assets/wahano-safar-suraksha-plans-45O0A31Z.js"
	},
	"/assets/wallet-DJ4r13Jf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-No7VCjNkgjkXXExSXoFKGyD5EZE\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 213,
		"path": "../public/assets/wallet-DJ4r13Jf.js"
	},
	"/assets/wallet-cards-Cdd6A7JB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-YOoj0sfXN9f9n+vvLOoPg8Ey5Pk\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 328,
		"path": "../public/assets/wallet-cards-Cdd6A7JB.js"
	},
	"/assets/wallet-BO2dTMVL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-KsPTctZRTT+2qY2XP2wHYVJVWw4\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 286,
		"path": "../public/assets/wallet-BO2dTMVL.js"
	},
	"/assets/wallets-Ch9o687L.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48-HqdFmI7FXHSwxrdio8Ha87DwKq4\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 72,
		"path": "../public/assets/wallets-Ch9o687L.js"
	},
	"/assets/withdraw-requests-Da5zU538.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22fd-WXW7S0osPjxCtzzn4FA5iy0KZTA\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 8957,
		"path": "../public/assets/withdraw-requests-Da5zU538.js"
	},
	"/assets/x-C8KfLpuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-cEASlw4mm4raLLKkjJZ6V05LYrE\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 154,
		"path": "../public/assets/x-C8KfLpuG.js"
	},
	"/assets/wahano-safar-suraksha-Bzt0B2L4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d36a-wiOOx2R0dSRcRBl3fj3LLjQ4xWk\"",
		"mtime": "2026-12-16T17:40:19.221Z",
		"size": 54122,
		"path": "../public/assets/wahano-safar-suraksha-Bzt0B2L4.js"
	},
	"/images/hero/logo-wahano.jpeg": {
		"type": "image/jpeg",
		"etag": "\"d228-myaTQfd9knnkf3SpCbJYE0z5dHU\"",
		"mtime": "2026-12-16T17:40:21.445Z",
		"size": 53800,
		"path": "../public/images/hero/logo-wahano.jpeg"
	},
	"/images/sections/night-road-light-trail.webp": {
		"type": "image/webp",
		"etag": "\"6b2a-mZ+Yq5JuSNMRbYIdQPmBaYNX5rU\"",
		"mtime": "2026-12-16T17:40:21.445Z",
		"size": 27434,
		"path": "../public/images/sections/night-road-light-trail.webp"
	},
	"/images/hero/vahano-hero-cab.webp": {
		"type": "image/webp",
		"etag": "\"1e754-rzMfxcuVBxX0zpG+J6jwBNqCdgc\"",
		"mtime": "2026-12-16T17:40:21.448Z",
		"size": 124756,
		"path": "../public/images/hero/vahano-hero-cab.webp"
	},
	"/images/vehicles/hatchback.webp": {
		"type": "image/webp",
		"etag": "\"8a94-1j/ESlpiHJaIjiXbZiIFxLIj0l8\"",
		"mtime": "2026-12-16T17:40:21.446Z",
		"size": 35476,
		"path": "../public/images/vehicles/hatchback.webp"
	},
	"/images/vehicles/sedan.webp": {
		"type": "image/webp",
		"etag": "\"7dc0-zNi7kqHNWxU5bFKd5XHAwZNwW1M\"",
		"mtime": "2026-12-16T17:40:21.448Z",
		"size": 32192,
		"path": "../public/images/vehicles/sedan.webp"
	},
	"/images/vehicles/suv.webp": {
		"type": "image/webp",
		"etag": "\"9d34-OaIY+aLyqOKyuiDHEHFxRMQBcmk\"",
		"mtime": "2026-12-16T17:40:21.448Z",
		"size": 40244,
		"path": "../public/images/vehicles/suv.webp"
	},
	"/images/vehicles/tempo.webp": {
		"type": "image/webp",
		"etag": "\"a3c2-YKyIf2DN8OqXR1aVgh7ns3ifpiA\"",
		"mtime": "2026-12-16T17:40:21.448Z",
		"size": 41922,
		"path": "../public/images/vehicles/tempo.webp"
	},
	"/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png": {
		"type": "image/png",
		"etag": "\"1d65ea-JrU2nORIc+UofsD6qsvJR5mPX08\"",
		"mtime": "2026-12-16T17:40:21.481Z",
		"size": 1926634,
		"path": "../public/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png"
	},
	"/safar-suraksha/images/hero/hero-background.png": {
		"type": "image/png",
		"etag": "\"1eb8c4-STXZ/Sxg78sjQxdcBNSm+dDhosY\"",
		"mtime": "2026-12-16T17:40:21.469Z",
		"size": 2013380,
		"path": "../public/safar-suraksha/images/hero/hero-background.png"
	},
	"/safar-suraksha/images/plans/plan-hero.png": {
		"type": "image/png",
		"etag": "\"25a97c-q2MMB6pddW500rFLIzm4aOFdJ2c\"",
		"mtime": "2026-12-16T17:40:21.465Z",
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
var _lazy_jPiqzv = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_jPiqzv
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
