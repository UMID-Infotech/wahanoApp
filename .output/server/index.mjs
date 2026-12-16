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
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2ac5-ye1OdVGL0hW9/Ce3VQQfxl2Vu1A\"",
		"mtime": "2026-12-16T17:20:19.676Z",
		"size": 10949,
		"path": "../public/favicon.ico"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2532-P1u486agW3ymimJYHS3VvIiBLK8\"",
		"mtime": "2026-12-16T17:20:19.676Z",
		"size": 9522,
		"path": "../public/favicon.svg"
	},
	"/icons.svg": {
		"type": "image/svg+xml",
		"etag": "\"13a7-+Yl6wl4T3p6mAdLxrF2TU9++/No\"",
		"mtime": "2026-12-16T17:20:19.677Z",
		"size": 5031,
		"path": "../public/icons.svg"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-16T17:20:19.677Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/fonts/inter-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"bc80-8R1ym7Ck2DUNLqPQ/AYs9u8tUpg\"",
		"mtime": "2026-12-16T17:20:19.672Z",
		"size": 48256,
		"path": "../public/fonts/inter-latin-wght-normal.woff2"
	},
	"/fonts/manrope-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"6104-tClRAUxeyhJ0nYekcGyvItxP4IE\"",
		"mtime": "2026-12-16T17:20:19.673Z",
		"size": 24836,
		"path": "../public/fonts/manrope-latin-wght-normal.woff2"
	},
	"/images/wahano-logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"f887-9OcqCsttKHEVSuRoaBCvyNnmJCM\"",
		"mtime": "2026-12-16T17:20:19.672Z",
		"size": 63623,
		"path": "../public/images/wahano-logo.jpeg"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"1ad11-bTmSlN7O8aG/0eJ/cruQez+aSag\"",
		"mtime": "2026-12-16T17:20:19.676Z",
		"size": 109841,
		"path": "../public/favicon.png"
	},
	"/logo/favicon.png": {
		"type": "image/png",
		"etag": "\"1ae59-wo+CZ7gztHIMJVOwpSRJ2/OUEOY\"",
		"mtime": "2026-12-16T17:20:19.672Z",
		"size": 110169,
		"path": "../public/logo/favicon.png"
	},
	"/logo/logo-wahano.png": {
		"type": "image/png",
		"etag": "\"1f04b-xnDblVSCM//oUXnp6MrWLPSZ7WY\"",
		"mtime": "2026-12-16T17:20:19.675Z",
		"size": 127051,
		"path": "../public/logo/logo-wahano.png"
	},
	"/assets/AdminControls-OSW-oaDa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"969-j/Kq8WlIN1vh0n5sX16JKzoGyak\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 2409,
		"path": "../public/assets/AdminControls-OSW-oaDa.js"
	},
	"/assets/AgentAccountsContent-nEzYXkEI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d70-WDGEx3i1j397C2FX2tAFZ0H1MDs\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 7536,
		"path": "../public/assets/AgentAccountsContent-nEzYXkEI.js"
	},
	"/assets/AgentEarningsContent-DqXlLqJ3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e0-jCgIoqsIttdIRv6ln95W2MgvAco\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 5088,
		"path": "../public/assets/AgentEarningsContent-DqXlLqJ3.js"
	},
	"/assets/AgentDashboardContent-z-b2pw3X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"105a-qZA8K/fZJdPi2uEQoO3yFsmAR34\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4186,
		"path": "../public/assets/AgentDashboardContent-z-b2pw3X.js"
	},
	"/assets/AgentForm-DFNemhw6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24fe-UimR9upqhBBCQUdHPxqZ/wUZgP4\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 9470,
		"path": "../public/assets/AgentForm-DFNemhw6.js"
	},
	"/assets/AgentLayout-Cc7oObGz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169e-n44S2XkyCsXKA0hGAll5uGScfkQ\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 5790,
		"path": "../public/assets/AgentLayout-Cc7oObGz.js"
	},
	"/assets/AgentSoldPlansContent-C8DuMh6f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a64-I0cc5C5KZ/JBAPDcnOmEdJyV/No\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 2660,
		"path": "../public/assets/AgentSoldPlansContent-C8DuMh6f.js"
	},
	"/assets/CouponForm-B2flal40.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158e-ly+JhNee7ZUfnZ3wlP3T/ujIEOI\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 5518,
		"path": "../public/assets/CouponForm-B2flal40.js"
	},
	"/assets/DriverLayout-UEoTJd6e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fe0-C8PtO5ufARzEqjAJkh3Iw8dul/A\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4064,
		"path": "../public/assets/DriverLayout-UEoTJd6e.js"
	},
	"/assets/EducationVideoForm-E_kUfyk8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b5-Tp/ZA9EGuwxLZM9fCQNWLrj/MSY\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 9397,
		"path": "../public/assets/EducationVideoForm-E_kUfyk8.js"
	},
	"/assets/EnquiriesContent-8jPm5mxt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2843-VZA4A1WewamPD0v0kiPKmo5zvx4\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 10307,
		"path": "../public/assets/EnquiriesContent-8jPm5mxt.js"
	},
	"/assets/FaqForm-MpKWff3S.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1352-YPP7CqPZsT73A6javzQrfJrzIgg\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4946,
		"path": "../public/assets/FaqForm-MpKWff3S.js"
	},
	"/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png": {
		"type": "image/png",
		"etag": "\"a9ce5-XpzgX8w1zBQrxHBILtbudsW6FEo\"",
		"mtime": "2026-12-16T17:20:19.679Z",
		"size": 695525,
		"path": "../public/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png"
	},
	"/logo/vahano-logo.png": {
		"type": "image/png",
		"etag": "\"7b8c1-6ZzbeREHqnK+nAx+63BiAvtlfCY\"",
		"mtime": "2026-12-16T17:20:19.676Z",
		"size": 506049,
		"path": "../public/logo/vahano-logo.png"
	},
	"/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"481c-wx4Eq7FC2qKkuBCkxrgSZrw9fkM\"",
		"mtime": "2026-12-16T17:20:19.676Z",
		"size": 18460,
		"path": "../public/apple-touch-icon.png"
	},
	"/assets/Match-D91REzKG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bdf9-Aw0Q0IH324EFuFBicRpHeE/aOuU\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 48633,
		"path": "../public/assets/Match-D91REzKG.js"
	},
	"/assets/PartnerDirectory-oVrnz6s7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ae8-LfTB5Vkj/5aMnuF8hmrbAYf4Jt8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 10984,
		"path": "../public/assets/PartnerDirectory-oVrnz6s7.js"
	},
	"/assets/PartnerReport-EjuVnOT2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21f4-5sXNoDPzswWitE71x6TeFA03gvc\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 8692,
		"path": "../public/assets/PartnerReport-EjuVnOT2.js"
	},
	"/assets/PeriodPicker-Co6JFuBA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5f6-jGtASeaT3rFHQ+X5fn1UwmXY4KE\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 1526,
		"path": "../public/assets/PeriodPicker-Co6JFuBA.js"
	},
	"/assets/SafarSurakshaBottomNav-Cl-9hVNz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102c-w/u+cwuLsMEaC94MmqK71kxvh+Y\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4140,
		"path": "../public/assets/SafarSurakshaBottomNav-Cl-9hVNz.js"
	},
	"/assets/SafarSurakshaHeader-BPFkl9vl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b1-qy9uDf1JjTo54OHuWMRpfmr1en8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 5297,
		"path": "../public/assets/SafarSurakshaHeader-BPFkl9vl.js"
	},
	"/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"584-3vQgNE5EPotjmAZfHJMx/yL5lvw\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 1412,
		"path": "../public/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js"
	},
	"/assets/SafarSurakshaPlanForm-D8LKBrdk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"490f-sicF9czm4sJRzx+TwM+PRiAQNAk\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 18703,
		"path": "../public/assets/SafarSurakshaPlanForm-D8LKBrdk.js"
	},
	"/assets/ServiceContent-2DXj3ltK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374e-nwfar01y6wIlOnGpKNM8F4LSXy8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 14158,
		"path": "../public/assets/ServiceContent-2DXj3ltK.js"
	},
	"/assets/ServiceSelect-t_B-qkAR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"248-zi/Q25N//m+BLkb4LHcrOGsSOF4\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 584,
		"path": "../public/assets/ServiceSelect-t_B-qkAR.js"
	},
	"/assets/VerificationDetails-D9mRhZbD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-rpx3n3AyBWHoApnfPC76ExCM4j8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 2162,
		"path": "../public/assets/VerificationDetails-D9mRhZbD.js"
	},
	"/assets/Wallet-BFvBAkrJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25da-zjdEJBfrB4PUcV7McKT65jFOoEY\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 9690,
		"path": "../public/assets/Wallet-BFvBAkrJ.js"
	},
	"/assets/WebsiteEditor-D7qFSAGs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b44-DBkV/fwDhCg0Ww5SRggTI9ZfgD0\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 11076,
		"path": "../public/assets/WebsiteEditor-D7qFSAGs.js"
	},
	"/assets/_slug-C5bi4019.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29f8-74pcG+V7s/70d+u5WcOt30Q+nfE\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 10744,
		"path": "../public/assets/_slug-C5bi4019.js"
	},
	"/assets/_slug_.apply-B8DH5f-k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a10c-xdQ/bAlFP5bkTJ+Ek7jE1ZZVYyY\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 41228,
		"path": "../public/assets/_slug_.apply-B8DH5f-k.js"
	},
	"/assets/about-B44I6HKF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a89-Z5j0EGNRSFl2/QijWDuTVa7fOO8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 10889,
		"path": "../public/assets/about-B44I6HKF.js"
	},
	"/assets/accounts-AtJcU-6v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-3d8ESSPUnF0Knf/oUaB3o1sYd9Q\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 301,
		"path": "../public/assets/accounts-AtJcU-6v.js"
	},
	"/assets/accounts-DXjZqz9D.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-lO9cn7zgSN9qJ+50W8M2gD+fuk0\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 300,
		"path": "../public/assets/accounts-DXjZqz9D.js"
	},
	"/assets/accessFormat-BO76tk5Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-J/IXMoixulmmr5YUj6Tbg8n2xwQ\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 184,
		"path": "../public/assets/accessFormat-BO76tk5Y.js"
	},
	"/assets/admin-BoVfTWG9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2951-vWbkf8b7PWK4LG4n7oi+xERVtGA\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 10577,
		"path": "../public/assets/admin-BoVfTWG9.js"
	},
	"/assets/agent-login-Pr-FRLop.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189e-jyFhzUBfh+NpSB1cTTrCIzur1+c\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 6302,
		"path": "../public/assets/agent-login-Pr-FRLop.js"
	},
	"/assets/admin-CS7h813w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ad-lo0JQgFBvacl+fBtXXp3PoA4d68\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 173,
		"path": "../public/assets/admin-CS7h813w.js"
	},
	"/assets/agent-requests-DlpgmORC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd6-8HPLwHzrzz/MD8jwhI/L0IcC3Rw\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 8150,
		"path": "../public/assets/agent-requests-DlpgmORC.js"
	},
	"/assets/agentRequestService-B5k4kf0c.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-AePbZ2PFia+T8QgCbSrWr3Q+8z0\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 216,
		"path": "../public/assets/agentRequestService-B5k4kf0c.js"
	},
	"/assets/agentPanelService-G3sn6g3U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0-O92sHuAFPqlZne0yNzxC9dEPGgU\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 736,
		"path": "../public/assets/agentPanelService-G3sn6g3U.js"
	},
	"/assets/agentService-CHaskm3e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21b-5Lp+1cKEmcOahPGS12v0pQoSJW4\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 539,
		"path": "../public/assets/agentService-CHaskm3e.js"
	},
	"/assets/agents-BFRD-D7Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-l70NCRzrDGIShX+sYLRvERsI+Ys\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 167,
		"path": "../public/assets/agents-BFRD-D7Q.js"
	},
	"/assets/alert-dialog-Br2lLyxg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1355-6TmIFhwKNt+2+O4fZODiDavgm0k\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4949,
		"path": "../public/assets/alert-dialog-Br2lLyxg.js"
	},
	"/assets/arrow-left-BJ80s0We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-MzJ2/seTy1Jr9W8cRKaq3UVvRBU\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BJ80s0We.js"
	},
	"/assets/arrow-right-DEt92_vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-80CiAEqGetdsMNsaAAkH02lBmJE\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 165,
		"path": "../public/assets/arrow-right-DEt92_vj.js"
	},
	"/assets/arrow-up-right-BAOceg4e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-FfiNH/g9LgNSPWFZ4KG4XktLuuI\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 167,
		"path": "../public/assets/arrow-up-right-BAOceg4e.js"
	},
	"/assets/avatar-B0VMMwFa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1351-kiz3bHr+CSqtt5yCXU1+Fk+u5IU\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 4945,
		"path": "../public/assets/avatar-B0VMMwFa.js"
	},
	"/assets/badge-Dj2nrX9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"305-sARRv1MLqRndCyxI19MpVb/LQ94\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 773,
		"path": "../public/assets/badge-Dj2nrX9T.js"
	},
	"/assets/badge-check-DCnXeSQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-HW+9dHGp3v0ig+Y2NWQ+aLt3tO0\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 316,
		"path": "../public/assets/badge-check-DCnXeSQu.js"
	},
	"/assets/banners-DvEHpVr8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-lI3DQl2mxxVxdeiawvMvMsC2tVM\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 158,
		"path": "../public/assets/banners-DvEHpVr8.js"
	},
	"/assets/become-agent-DIEvr8OU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44e1-2ojniRxKRccL+abOsdXXptKXnIU\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 17633,
		"path": "../public/assets/become-agent-DIEvr8OU.js"
	},
	"/assets/building-2-BUvIvbhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-IQ6OonQisola/2bINaOIIxv6rAQ\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 383,
		"path": "../public/assets/building-2-BUvIvbhn.js"
	},
	"/assets/business-rules-t9lqChj3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3861-/6uUC2GWhL1S39wdgSEpnnZi4gk\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 14433,
		"path": "../public/assets/business-rules-t9lqChj3.js"
	},
	"/assets/button-Bv5Wtn56.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7648-r5n6MSANwrWlnVX9tblRNiwWYKA\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 30280,
		"path": "../public/assets/button-Bv5Wtn56.js"
	},
	"/assets/calendar-clock--bknUZnt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-GL4QjlYbiW/nVLhd1hUjpvJpi9I\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 378,
		"path": "../public/assets/calendar-clock--bknUZnt.js"
	},
	"/assets/card-D9GaPPZ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76c-s91Be2RxMrqBs6ZHtdp6AV4kcMs\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 1900,
		"path": "../public/assets/card-D9GaPPZ4.js"
	},
	"/assets/categories-Da3yixeG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-G3ETtxw5rgk2vgViW9E3DJrXKPI\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 3646,
		"path": "../public/assets/categories-Da3yixeG.js"
	},
	"/assets/check-CMUWlbBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-ubPw/p8fm43jQLFpd2FA0reEGW8\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 124,
		"path": "../public/assets/check-CMUWlbBh.js"
	},
	"/assets/chevron-down-BSX6YjEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-VXDX4wpR44z+fgn3FUoU4ZN2F70\"",
		"mtime": "2026-12-16T17:20:17.692Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BSX6YjEJ.js"
	},
	"/assets/chevron-right-CnT_PwnV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-DokUeeLjw4yL3KKakOKga7f0XNI\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 130,
		"path": "../public/assets/chevron-right-CnT_PwnV.js"
	},
	"/assets/circle-alert-1s1A09ZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-DALFhyvgAHofHYR/xjHeQRoWLcg\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 250,
		"path": "../public/assets/circle-alert-1s1A09ZL.js"
	},
	"/assets/circle-check-CvfRVS05.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-J36J3VeeTZdUK0ey0P/9PX4bZHA\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 178,
		"path": "../public/assets/circle-check-CvfRVS05.js"
	},
	"/assets/circle-question-mark-B_or9MZv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kdmi6oJ2qMmwLG22xkir66cux/4\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 248,
		"path": "../public/assets/circle-question-mark-B_or9MZv.js"
	},
	"/assets/clipboard-list-BLo8LpKv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19b-P6MsznnMlAh04MoyWi5VrPnEzDc\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 411,
		"path": "../public/assets/clipboard-list-BLo8LpKv.js"
	},
	"/assets/coupon-usage-D_6FGJhd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b5-f2HH0dsezMKmOa6h2hhXrBGk5JE\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 5045,
		"path": "../public/assets/coupon-usage-D_6FGJhd.js"
	},
	"/assets/couponService-vh4anGAc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d5-+jNlFCEFKvgNHY2wiRl/JFNoKlU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 469,
		"path": "../public/assets/couponService-vh4anGAc.js"
	},
	"/assets/coupons-BqYidQv8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11de-VW1yciYngXRfvlEz5fReHgP45Ds\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 4574,
		"path": "../public/assets/coupons-BqYidQv8.js"
	},
	"/assets/dashboard-A3Zxs1TU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43d7-jJTCisUihdWN5oNToEKtIwzINyU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 17367,
		"path": "../public/assets/dashboard-A3Zxs1TU.js"
	},
	"/assets/createLucideIcon-DYXLr7lg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-ZXdfFDfCv40CSVKlO/UQ1fBzDaU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1195,
		"path": "../public/assets/createLucideIcon-DYXLr7lg.js"
	},
	"/assets/dashboard-Bqw1ApEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1366-3TLB4AugikPiZeE/s/AGmS7v0f8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 4966,
		"path": "../public/assets/dashboard-Bqw1ApEJ.js"
	},
	"/assets/dashboard-Cr79IP60.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-xjffD980xoKHN0lmXHrxhq8VePI\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 302,
		"path": "../public/assets/dashboard-Cr79IP60.js"
	},
	"/assets/dashboard-DQ2QkrXT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-lEi7QsjGsUz+lxpire0Tq0KleK8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 301,
		"path": "../public/assets/dashboard-DQ2QkrXT.js"
	},
	"/assets/dist-DHelEWWZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"800d-kF+X57K9ijkHQaf8U8G1IhBNa3I\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 32781,
		"path": "../public/assets/dist-DHelEWWZ.js"
	},
	"/assets/documents-C3wVt3Wk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7e5-L/bEwTL3TXMzeTexYrIHB2wJalc\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 2021,
		"path": "../public/assets/documents-C3wVt3Wk.js"
	},
	"/assets/download-B_dvFgB9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-s6Vgg1gYr4a3WcaLN0FN/jI5vkM\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 232,
		"path": "../public/assets/download-B_dvFgB9.js"
	},
	"/assets/driver-directory-DB4AvPtY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2414-ty5XUeVurvHAxo+s4K5O0K65gBs\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 9236,
		"path": "../public/assets/driver-directory-DB4AvPtY.js"
	},
	"/assets/driverDocumentService-BvkkTmHZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b6-R+IHPWoiqmU49Swk+4Jgr4Xxfv8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1718,
		"path": "../public/assets/driverDocumentService-BvkkTmHZ.js"
	},
	"/assets/driverRegistrationService-CHRHGVfB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112-5p9p9P98LkZR94gWYOqi/tyjwhU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 274,
		"path": "../public/assets/driverRegistrationService-CHRHGVfB.js"
	},
	"/assets/driverService-NKIxU1Gm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-D/3oQ/pkIqyhDL25fgqqdix8Jpk\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 509,
		"path": "../public/assets/driverService-NKIxU1Gm.js"
	},
	"/assets/drivers-B38Sn79F.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2fd4-ot9viXm5+4YvzVYqxyr5fqZbG5o\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 12244,
		"path": "../public/assets/drivers-B38Sn79F.js"
	},
	"/assets/earnings-Bd9khU_B.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-wo/qRZOZvR0iLiuM0dg1RHoQ5Ds\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 300,
		"path": "../public/assets/earnings-Bd9khU_B.js"
	},
	"/assets/earnings-CFihqZYz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-wYvsrXNmR4qARC3TwBy0BAC4xWU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 301,
		"path": "../public/assets/earnings-CFihqZYz.js"
	},
	"/assets/edit-B2oe_VPJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-VjEV6tG9D8JfgBR8A/pmi+EBfv8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 2162,
		"path": "../public/assets/edit-B2oe_VPJ.js"
	},
	"/assets/dropdown-menu-ChuR9lla.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d400-G0ZeaKo1oplV+jMSvrupdRT2rrU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 54272,
		"path": "../public/assets/dropdown-menu-ChuR9lla.js"
	},
	"/assets/edit-BhIj_2zp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"737-/EKrn1smlAqIcn8YVPaYl3H7528\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1847,
		"path": "../public/assets/edit-BhIj_2zp.js"
	},
	"/assets/edit-B3nbFWlY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f9-hcnhzEaNWtqCh8hkgzU3wuddwhU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1785,
		"path": "../public/assets/edit-B3nbFWlY.js"
	},
	"/assets/edit-C1Hgxv_s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1de9-IYvSsgJoMvDlrybmTLQZU8/pRFc\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 7657,
		"path": "../public/assets/edit-C1Hgxv_s.js"
	},
	"/assets/edit-CoXCceAV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"707-UDWcdHkUla1I1rKrpdb9kY+8g3o\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1799,
		"path": "../public/assets/edit-CoXCceAV.js"
	},
	"/assets/edit-D9YVbWGz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-a2VANqL8UefPjDSFue2tNQDBEFM\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1968,
		"path": "../public/assets/edit-D9YVbWGz.js"
	},
	"/assets/education-Dl_nPR8q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129e-1ezphe2coe9wqpfdK7Z1dX+/zD8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 4766,
		"path": "../public/assets/education-Dl_nPR8q.js"
	},
	"/assets/educationService-Br9SfTCy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-2Tkcnppb611HXEguYah8y+pNuCA\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 688,
		"path": "../public/assets/educationService-Br9SfTCy.js"
	},
	"/assets/enquiries-B6kTxtJy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-FBK3/Z5OrncPOtM81HJ/MsoRgbA\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 296,
		"path": "../public/assets/enquiries-B6kTxtJy.js"
	},
	"/assets/enquiries-DdkZkMu2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52-n/+yHO1Tf4XJnST8kmSBW83tMTo\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 82,
		"path": "../public/assets/enquiries-DdkZkMu2.js"
	},
	"/assets/enquiries-DfK_2C14.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-0zu76a66GFe3P/WcpAr5q+rAu2M\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 297,
		"path": "../public/assets/enquiries-DfK_2C14.js"
	},
	"/assets/enquiryService-DpP9cEvU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ad-CRfs+bEBZZrfukvR1pv74g+mL0Y\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 941,
		"path": "../public/assets/enquiryService-DpP9cEvU.js"
	},
	"/assets/external-link-DLZ5FfsR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-46fiQpDF8YVdzTd8euF89hWbPz4\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 251,
		"path": "../public/assets/external-link-DLZ5FfsR.js"
	},
	"/assets/eye-CXxtzH04.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"279-Pfg9k+Iq6kEskdL7ifZ+ic3Nqv8\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 633,
		"path": "../public/assets/eye-CXxtzH04.js"
	},
	"/assets/faqService-wWn3AVLc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-RTP2i83wrF44HjcQAvDHpjji3n4\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 546,
		"path": "../public/assets/faqService-wWn3AVLc.js"
	},
	"/assets/faqs-DAGTdehY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127c-2gS6tg3Lok0Dgtv97I1bNDBo9kY\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 4732,
		"path": "../public/assets/faqs-DAGTdehY.js"
	},
	"/assets/franchises-D_NZFS79.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-eK1e7l6IWXxhhp7JzIsa+PpUCB0\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 168,
		"path": "../public/assets/franchises-D_NZFS79.js"
	},
	"/assets/file-text-DlDnP1qc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-+qVjiBmOV1WYccBC2ymj0gmk+m0\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 385,
		"path": "../public/assets/file-text-DlDnP1qc.js"
	},
	"/assets/headset-D-x_xex5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a-VLs0TD9sgBDH12netqoIc98sWl0\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 298,
		"path": "../public/assets/headset-D-x_xex5.js"
	},
	"/assets/history-Dvf-RPTp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ed-IewXjD3e76jIkQNyNP5rZT9oRlY\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 237,
		"path": "../public/assets/history-Dvf-RPTp.js"
	},
	"/assets/house-BjurH42r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fb-347/cYa2UhIQH5JYUZFv+u/ZIhI\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 507,
		"path": "../public/assets/house-BjurH42r.js"
	},
	"/assets/image-naKqo6kL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d-yinks1188OHOU7892c0dO3ekQpQ\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 269,
		"path": "../public/assets/image-naKqo6kL.js"
	},
	"/assets/image-plus-CwRjcqDw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-JtKXRIBiUBA5huWYKuGhc+YK6c4\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 363,
		"path": "../public/assets/image-plus-CwRjcqDw.js"
	},
	"/assets/indiaStatesCities-y3534UGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1774-6Buc13YlrBcKZnwG2366qJyKzHg\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 6004,
		"path": "../public/assets/indiaStatesCities-y3534UGx.js"
	},
	"/assets/info-CJkX1ma_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc-GRdYaJlbGJhHlCbQ/hPmvvY/PAw\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 204,
		"path": "../public/assets/info-CJkX1ma_.js"
	},
	"/assets/input-BVggMhiz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-gcNOjiHYGOSUnBQZHqn68kx/vso\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 622,
		"path": "../public/assets/input-BVggMhiz.js"
	},
	"/assets/instructions-yMBL_gEa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-pGswI4l/P0WWDsRqAtvWPl0vauk\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 163,
		"path": "../public/assets/instructions-yMBL_gEa.js"
	},
	"/assets/jsx-runtime-CFD9_TfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ee-nxGoyVMvPBb0Z+EQGjS+eZtyiWE\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 8430,
		"path": "../public/assets/jsx-runtime-CFD9_TfC.js"
	},
	"/assets/label-DuKbCW4U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e3-cJ+xgSjV4jIFMmZbN0pquicmsbU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 995,
		"path": "../public/assets/label-DuKbCW4U.js"
	},
	"/assets/login-dhR-4-Qh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91d-WmmqmBv8VCeqGcDNzzlspoz//0c\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 2333,
		"path": "../public/assets/login-dhR-4-Qh.js"
	},
	"/assets/link-sjYHJGYI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5925-Xq7gdnUtyu6u9voHd2A+D/wnibE\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 22821,
		"path": "../public/assets/link-sjYHJGYI.js"
	},
	"/assets/index-gKei3S6d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"47e4f-fiSN8mmd0CDp7uBkDhw/vlgl9ro\"",
		"mtime": "2026-12-16T17:20:17.687Z",
		"size": 294479,
		"path": "../public/assets/index-gKei3S6d.js"
	},
	"/assets/mail-C1GUw6BU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-Z2Gc8mRnWMz5XtLd3EErNwP6rfQ\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 213,
		"path": "../public/assets/mail-C1GUw6BU.js"
	},
	"/assets/message-square-text-BoS2TnkA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-4znDZSeERIwqhAcVcbN7O8StIrg\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 346,
		"path": "../public/assets/message-square-text-BoS2TnkA.js"
	},
	"/assets/new-DTWndqqY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4b3-p5aUvHxyDxEc6lt2t+jN6Cn5UGM\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1203,
		"path": "../public/assets/new-DTWndqqY.js"
	},
	"/assets/new-DlrCModt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1-gvKpK+5+PCOKztt+6n/0AVagZII\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1249,
		"path": "../public/assets/new-DlrCModt.js"
	},
	"/assets/new-DoPKJ1ap.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5cd-UnrHSXdOyGd3PwJZUIJ07FUkOSU\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1485,
		"path": "../public/assets/new-DoPKJ1ap.js"
	},
	"/assets/new-fVKWnqn22.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"459-hJA7OybQPc7fY18xtbFxtcqMd+4\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1113,
		"path": "../public/assets/new-fVKWnqn22.js"
	},
	"/assets/new-vrmhCOCT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42f-8CwoG1ZTFt7uyKduQHL+s7A+kYQ\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 1071,
		"path": "../public/assets/new-vrmhCOCT.js"
	},
	"/assets/partner-commissions-Cy0SCDeT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95-9G5aQQFU6WVCCu3BC3FHH3FcsAg\"",
		"mtime": "2026-12-16T17:20:17.693Z",
		"size": 149,
		"path": "../public/assets/partner-commissions-Cy0SCDeT.js"
	},
	"/assets/partners._id-B5HruKWb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-G9jO2b36h49Z3YsS96LvndKUS/E\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 216,
		"path": "../public/assets/partners._id-B5HruKWb.js"
	},
	"/assets/pencil-C0qpxEi4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-CLOvHMkCSJ83cMaVWTsJFyc5EiA\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 276,
		"path": "../public/assets/pencil-C0qpxEi4.js"
	},
	"/assets/period-DFz2Kq0f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3af-eILjw4/mjh8jMFqONz14RzPnH8s\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 943,
		"path": "../public/assets/period-DFz2Kq0f.js"
	},
	"/assets/phone-CEDSqNDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-BQF/yPz40+H6inXunL3LDsFv/wo\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 322,
		"path": "../public/assets/phone-CEDSqNDN.js"
	},
	"/assets/phone-call-BMxCDRSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-SxApbWOiJhV7AyOMRDSNdfrAuHk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 423,
		"path": "../public/assets/phone-call-BMxCDRSm.js"
	},
	"/assets/plans-DBswVvAr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"caf-dA2+9l4Qx10J+HVVdyqYqxUfsD4\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 3247,
		"path": "../public/assets/plans-DBswVvAr.js"
	},
	"/assets/plus-Ct_wQb_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-F5iGGSqoCzqZFxA7a8bh7hLSeYE\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 153,
		"path": "../public/assets/plus-Ct_wQb_i.js"
	},
	"/assets/privacy-policy-BoUcV8T9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7030-CnHh71hj8tSMPOCL4H451J3slu4\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 28720,
		"path": "../public/assets/privacy-policy-BoUcV8T9.js"
	},
	"/assets/profile-mAJAUukj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cca-GA1waseerQ9A31sJ/Qn7qitC4Gk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 3274,
		"path": "../public/assets/profile-mAJAUukj.js"
	},
	"/assets/react-dom-B7QfK7fM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dda-oo6qGDw0iFSFegJgZXq/KapN7vs\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 3546,
		"path": "../public/assets/react-dom-B7QfK7fM.js"
	},
	"/assets/refresh-cw-BWOlLr_a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-ZgUjCeJdx6ZzjQsDax7guI2vnTs\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-BWOlLr_a.js"
	},
	"/assets/registrations-CdJI1AIJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1128-X9kn4DhZkX2SOXHiA1N3cH3bUd0\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 4392,
		"path": "../public/assets/registrations-CdJI1AIJ.js"
	},
	"/assets/safarSurakshaPlanService-B62iW02w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f7-06skxyaX1qYksyn1hOPMO2KwRKE\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1015,
		"path": "../public/assets/safarSurakshaPlanService-B62iW02w.js"
	},
	"/assets/salesPeriod-C9CDFZTo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77d-2XZhkZ38Tcbwxv+3HYRd6lOnsQQ\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1917,
		"path": "../public/assets/salesPeriod-C9CDFZTo.js"
	},
	"/assets/separator-BPnobP5w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c9-jv9pLVKT1p9evxqTGykWN3eI4zM\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1481,
		"path": "../public/assets/separator-BPnobP5w.js"
	},
	"/assets/serviceMaster-W2t0plSX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"180-LcIAFiWKhGySmVl1e85my737OjI\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 384,
		"path": "../public/assets/serviceMaster-W2t0plSX.js"
	},
	"/assets/services-B4Tk8zKW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dab-oKFXrtLpEZuo6X8932sxZ/2yDPk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 11691,
		"path": "../public/assets/services-B4Tk8zKW.js"
	},
	"/assets/services._slug-CwU3Cxs6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-QqA48DyAkCWeOqoXMOeH9WfUmsc\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 323,
		"path": "../public/assets/services._slug-CwU3Cxs6.js"
	},
	"/assets/sheet-CID8wYwK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-iMN6K4qFNpmN82fc4jAbVt9N0Vw\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 2503,
		"path": "../public/assets/sheet-CID8wYwK.js"
	},
	"/assets/shield-check-BNZL_jwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-gn6NYrpwhIG+NqQSWfCGftJvXeU\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 320,
		"path": "../public/assets/shield-check-BNZL_jwi.js"
	},
	"/assets/skeleton-BV2oHwnb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e5-c9J2vkkrEVW0scawO3TpbDoT1uw\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 229,
		"path": "../public/assets/skeleton-BV2oHwnb.js"
	},
	"/assets/sliders-horizontal-DudftzZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-ruXhMPD/5n1i50ivl3HxB24ksxI\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 424,
		"path": "../public/assets/sliders-horizontal-DudftzZF.js"
	},
	"/assets/sold-plans-DBCWjZs5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-QsH9v8pOlCEtMkHMic3Yse7c+X0\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 301,
		"path": "../public/assets/sold-plans-DBCWjZs5.js"
	},
	"/assets/sold-plans-I1C0eM09.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-IrmfNDKoNfJj6GXQ6P+b6dUBB4s\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 302,
		"path": "../public/assets/sold-plans-I1C0eM09.js"
	},
	"/assets/styles-5BpHdaH-.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"14f3f-oWt8YDpGlij5wNEYHBiYlkCOJzk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 85823,
		"path": "../public/assets/styles-5BpHdaH-.css"
	},
	"/assets/table-CsLwA13q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-irKNILBuQ8Aa4vGBHV/Z3Ge5igs\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1656,
		"path": "../public/assets/table-CsLwA13q.js"
	},
	"/assets/terms-2JhYzAO9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c-lBvnXNSnYBF0z4dwZ4Qx+3OrLgc\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 156,
		"path": "../public/assets/terms-2JhYzAO9.js"
	},
	"/assets/textarea-CIHWqCI9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"208-hu2ZPEokmIeFNuhC2s6wXlCAckU\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 520,
		"path": "../public/assets/textarea-CIHWqCI9.js"
	},
	"/assets/trash-2-BhyaS_MC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-0Hog1bRrP5GFxssUyQ8LbK8/968\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 328,
		"path": "../public/assets/trash-2-BhyaS_MC.js"
	},
	"/assets/upload-BlFGZ_Bn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a5-3GHIDmyfu+fNZ7aUVAcPR0my4VQ\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 4261,
		"path": "../public/assets/upload-BlFGZ_Bn.js"
	},
	"/assets/useAbout-CZNWuimx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2b-eMzDIScOSVf7mUySVLuwuGdI9ok\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 3627,
		"path": "../public/assets/useAbout-CZNWuimx.js"
	},
	"/assets/useEducationCategories-BeI9fayQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1288-O+xYdA3JgQe1N3P7NNsDfm0CsXA\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 4744,
		"path": "../public/assets/useEducationCategories-BeI9fayQ.js"
	},
	"/assets/useMatch-CMR0R8t7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a1-lT6rK2ByNwzZ3X5j+EzWZhC/r0Q\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1185,
		"path": "../public/assets/useMatch-CMR0R8t7.js"
	},
	"/assets/useQuery-BNQ_TRlc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2254-IhaQZd3S8oJf/wh9wZoyF2UNb/A\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 8788,
		"path": "../public/assets/useQuery-BNQ_TRlc.js"
	},
	"/assets/useRouter-CmLn4oke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b2-1rs86fiQ0VUrfSq8IlvjUACVhI8\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 690,
		"path": "../public/assets/useRouter-CmLn4oke.js"
	},
	"/assets/user-CK9CjMi6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-gq1YufETMU/7CU9NttbI36noZpk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 196,
		"path": "../public/assets/user-CK9CjMi6.js"
	},
	"/assets/userService-7288kALI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-Bp3rdU2QTRpvqREHHl0bYuFylCs\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 373,
		"path": "../public/assets/userService-7288kALI.js"
	},
	"/assets/users-D7aWS7yU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"364a-jlFPn0JEiL3U0PUJE/oUoZYPunc\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 13898,
		"path": "../public/assets/users-D7aWS7yU.js"
	},
	"/assets/users-D8LgAy9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-T9EdzsZanSOlFIrDuQQdrEQSWJM\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 306,
		"path": "../public/assets/users-D8LgAy9T.js"
	},
	"/assets/verification-D0LHAVXi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d37-Lxahs+S8JAohgpmwm2BhP70tLwA\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 3383,
		"path": "../public/assets/verification-D0LHAVXi.js"
	},
	"/assets/video-ct49Vbun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-gl0jKuIZQq4EsLPlWEn6krDWcrY\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 248,
		"path": "../public/assets/video-ct49Vbun.js"
	},
	"/assets/view-C9dbSpw4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"63a-U++vS4JIJAARpy7j+BW+pFbSD2U\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 1594,
		"path": "../public/assets/view-C9dbSpw4.js"
	},
	"/assets/wahano-safar-suraksha-DDht-8Ti.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d36a-lvmkuM5OT6DSv4aSHieWOFRMhS4\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 54122,
		"path": "../public/assets/wahano-safar-suraksha-DDht-8Ti.js"
	},
	"/assets/wahano-safar-suraksha-plans-DQU078hq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a3-6XA/mM9v4HPEw6iQTcEQ+BaVw/k\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 6051,
		"path": "../public/assets/wahano-safar-suraksha-plans-DQU078hq.js"
	},
	"/assets/wallet-BIl31L_6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-eBsv5Ju0VGseMZLnolcxpkHaR3E\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 213,
		"path": "../public/assets/wallet-BIl31L_6.js"
	},
	"/assets/wallet-BO2dTMVL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-KsPTctZRTT+2qY2XP2wHYVJVWw4\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 286,
		"path": "../public/assets/wallet-BO2dTMVL.js"
	},
	"/assets/wallet-cards-Cdd6A7JB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-YOoj0sfXN9f9n+vvLOoPg8Ey5Pk\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 328,
		"path": "../public/assets/wallet-cards-Cdd6A7JB.js"
	},
	"/assets/wallets-DD0kElPQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48-eYQ1PRYJj9InGdp7Axn/fn5ANdQ\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 72,
		"path": "../public/assets/wallets-DD0kElPQ.js"
	},
	"/assets/withdraw-requests-D0J9zvNy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22fd-YUi4AXDZKkjO0cW4B+H0ua/1Fw0\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 8957,
		"path": "../public/assets/withdraw-requests-D0J9zvNy.js"
	},
	"/assets/x-C8KfLpuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-cEASlw4mm4raLLKkjJZ6V05LYrE\"",
		"mtime": "2026-12-16T17:20:17.694Z",
		"size": 154,
		"path": "../public/assets/x-C8KfLpuG.js"
	},
	"/images/hero/logo-wahano.jpeg": {
		"type": "image/jpeg",
		"etag": "\"d228-myaTQfd9knnkf3SpCbJYE0z5dHU\"",
		"mtime": "2026-12-16T17:20:19.673Z",
		"size": 53800,
		"path": "../public/images/hero/logo-wahano.jpeg"
	},
	"/images/hero/vahano-hero-cab.webp": {
		"type": "image/webp",
		"etag": "\"1e754-rzMfxcuVBxX0zpG+J6jwBNqCdgc\"",
		"mtime": "2026-12-16T17:20:19.674Z",
		"size": 124756,
		"path": "../public/images/hero/vahano-hero-cab.webp"
	},
	"/images/sections/night-road-light-trail.webp": {
		"type": "image/webp",
		"etag": "\"6b2a-mZ+Yq5JuSNMRbYIdQPmBaYNX5rU\"",
		"mtime": "2026-12-16T17:20:19.673Z",
		"size": 27434,
		"path": "../public/images/sections/night-road-light-trail.webp"
	},
	"/images/vehicles/hatchback.webp": {
		"type": "image/webp",
		"etag": "\"8a94-1j/ESlpiHJaIjiXbZiIFxLIj0l8\"",
		"mtime": "2026-12-16T17:20:19.673Z",
		"size": 35476,
		"path": "../public/images/vehicles/hatchback.webp"
	},
	"/images/vehicles/sedan.webp": {
		"type": "image/webp",
		"etag": "\"7dc0-zNi7kqHNWxU5bFKd5XHAwZNwW1M\"",
		"mtime": "2026-12-16T17:20:19.674Z",
		"size": 32192,
		"path": "../public/images/vehicles/sedan.webp"
	},
	"/images/vehicles/suv.webp": {
		"type": "image/webp",
		"etag": "\"9d34-OaIY+aLyqOKyuiDHEHFxRMQBcmk\"",
		"mtime": "2026-12-16T17:20:19.675Z",
		"size": 40244,
		"path": "../public/images/vehicles/suv.webp"
	},
	"/images/vehicles/tempo.webp": {
		"type": "image/webp",
		"etag": "\"a3c2-YKyIf2DN8OqXR1aVgh7ns3ifpiA\"",
		"mtime": "2026-12-16T17:20:19.675Z",
		"size": 41922,
		"path": "../public/images/vehicles/tempo.webp"
	},
	"/safar-suraksha/images/hero/hero-background.png": {
		"type": "image/png",
		"etag": "\"1eb8c4-STXZ/Sxg78sjQxdcBNSm+dDhosY\"",
		"mtime": "2026-12-16T17:20:19.695Z",
		"size": 2013380,
		"path": "../public/safar-suraksha/images/hero/hero-background.png"
	},
	"/safar-suraksha/images/plans/plan-hero.png": {
		"type": "image/png",
		"etag": "\"25a97c-q2MMB6pddW500rFLIzm4aOFdJ2c\"",
		"mtime": "2026-12-16T17:20:19.695Z",
		"size": 2468220,
		"path": "../public/safar-suraksha/images/plans/plan-hero.png"
	},
	"/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png": {
		"type": "image/png",
		"etag": "\"1d65ea-JrU2nORIc+UofsD6qsvJR5mPX08\"",
		"mtime": "2026-12-16T17:20:19.683Z",
		"size": 1926634,
		"path": "../public/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png"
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
