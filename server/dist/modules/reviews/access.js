import { ROLES } from "../../constants/roles.js";
export const reviewPermissions = [
    "drivers",
    "agents",
    "franchises",
    "registrations",
    "approveRegistrations",
    "services",
    "createServices",
    "editServices",
    "salesSummary",
    "commissions",
    "reviews",
    "moderate",
    "rides",
    "trials",
    "grant",
    "subscriptions",
    "discount",
    "pricing",
    "dashboard",
    "profit",
    "finance",
    "complaints",
    "manageComplaints",
    "requests",
    "export",
];
const required = {
    approveRegistrations: "registrations",
    createServices: "services",
    editServices: "services",
    profit: "finance",
    requests: "finance",
    manageComplaints: "complaints",
    export: "finance",
    moderate: "reviews",
    grant: "trials",
    discount: "subscriptions",
};
export function validPermissions(input) {
    return (Array.isArray(input) &&
        new Set(input).size === input.length &&
        input.every((p) => reviewPermissions.includes(p) &&
            (!required[p] || input.includes(required[p]))));
}
// Only explicitly assigned staff operations can pass the admin router.
export const reviewAccess = (req, res, next) => {
    const user = req.user;
    if (user.role === ROLES.ADMIN)
        return next();
    const allowed = user.reviewPermissions ?? [];
    const can = (p) => user.role === ROLES.SUB_ADMIN &&
        allowed.includes(p) &&
        (!required[p] || allowed.includes(required[p]));
    const path = req.path.replace(/\/$/, "");
    const read = req.method === "GET";
    const summary = /^\/staff\/(drivers|agents|franchises|salesSummary|commissions)$/.exec(path);
    if (read && summary && can(summary[1]))
        return next();
    if (read && path === "/registrations" && can("registrations"))
        return next();
    if (req.method === "PATCH" &&
        /^\/registrations\/[a-f0-9]{24}$/.test(path) &&
        can("approveRegistrations"))
        return next();
    if (path === "/service-icons" &&
        (read || req.method === "POST") &&
        (can("createServices") || can("editServices")))
        return next();
    if (read && path === "/services" && can("services"))
        return next();
    if (req.method === "POST" && path === "/services" && can("createServices"))
        return next();
    if (can("editServices") &&
        ((read &&
            (["/safar-suraksha/plans", "/review-prices"].includes(path) ||
                /^\/price-history\/(services|plans|review-prices)\/[a-f0-9]{24}$/.test(path))) ||
            (req.method === "PUT" &&
                /^\/(services|review-prices)\/[a-f0-9]{24}$/.test(path)) ||
            (req.method === "PATCH" &&
                /^\/safar-suraksha\/plans\/[a-f0-9]{24}\/pricing$/.test(path))))
        return next();
    if (read &&
        can("dashboard") &&
        (path === "/business" || (path === "/business/export" && can("export"))))
        return next();
    if (read &&
        can("complaints") &&
        /^\/complaints(\/(summary|(driver\/)?[a-f0-9]{24}))?$/.test(path))
        return next();
    if (req.method === "PATCH" &&
        can("manageComplaints") &&
        /^\/complaints\/[a-f0-9]{24}\/status$/.test(path))
        return next();
    if (read &&
        can("finance") &&
        /^\/payments(\/(summary|balances|customer\/[a-f0-9]{24}|[pat]-[a-f0-9]{24}))?$/.test(path))
        return next();
    if (read && can("export") && path === "/payments/export")
        return next();
    if (can("requests") &&
        ((path === "/payment-requests" && (read || req.method === "POST")) ||
            (req.method === "POST" &&
                /^\/payment-requests\/[a-f0-9]{24}\/cancel$/.test(path))))
        return next();
    if (path === "/reviews" && read) {
        const section = req.query.section ?? "reviews";
        if (typeof section === "string" &&
            ["reviews", "rides", "trials", "subscriptions"].includes(section) &&
            can(section))
            return next();
    }
    if (/^\/reviews\/[a-f0-9]{24}$/i.test(path) &&
        (read || req.method === "PATCH") &&
        can("moderate"))
        return next();
    if (req.method === "POST" &&
        ["/reviews/default-trial", "/business-rules/trials"].includes(path) &&
        can("grant"))
        return next();
    if (/^\/reviews\/quotes\/[a-f0-9]{24}(\/[a-f0-9]{24})?$/i.test(path) &&
        (read || req.method === "PUT") &&
        can("discount"))
        return next();
    if (/^\/review-prices(\/[a-f0-9]{24}(\/history)?)?$/i.test(path) &&
        ["GET", "POST", "PUT"].includes(req.method) &&
        can("pricing"))
        return next();
    res
        .status(403)
        .json({ message: "This account does not have access to that operation." });
};
//# sourceMappingURL=access.js.map