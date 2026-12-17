import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/coupon-usage-CGSv-52V.js
var $$splitComponentImporter = () => import("./coupon-usage-CzbbVGZ7.mjs");
var Route = createFileRoute("/admin/coupon-usage")({
	validateSearch: (s) => typeof s["coupon"] === "string" ? { coupon: s["coupon"] } : {},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
