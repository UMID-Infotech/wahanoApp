import type { RequestHandler } from "express";
import { ROLES } from "../../constants/roles.js";

export const reviewPermissions = [
  "reviews",
  "moderate",
  "rides",
  "trials",
  "grant",
  "subscriptions",
  "discount",
  "pricing",
] as const;
const required: Record<string, string> = {
  moderate: "reviews",
  grant: "trials",
  discount: "subscriptions",
};
export function validPermissions(input: unknown): input is string[] {
  return (
    Array.isArray(input) &&
    new Set(input).size === input.length &&
    input.every(
      (p) =>
        reviewPermissions.includes(p) &&
        (!required[p] || input.includes(required[p])),
    )
  );
}
// Only explicitly assigned Review operations can pass the admin router.
export const reviewAccess: RequestHandler = (req, res, next) => {
  const user = req.user!;
  if (user.role === ROLES.ADMIN) return next();
  const allowed = user.reviewPermissions ?? [];
  const can = (p: string) =>
    user.role === ROLES.SUB_ADMIN &&
    allowed.includes(p) &&
    (!required[p] || allowed.includes(required[p]!));
  const path = req.path.replace(/\/$/, "");
  const read = req.method === "GET";
  if (path === "/reviews" && read) {
    const section = req.query.section ?? "reviews";
    if (
      typeof section === "string" &&
      ["reviews", "rides", "trials", "subscriptions"].includes(section) &&
      can(section)
    )
      return next();
  }
  if (
    /^\/reviews\/[a-f0-9]{24}$/i.test(path) &&
    (read || req.method === "PATCH") &&
    can("moderate")
  )
    return next();
  if (
    req.method === "POST" &&
    ["/reviews/default-trial", "/business-rules/trials"].includes(path) &&
    can("grant")
  )
    return next();
  if (
    /^\/reviews\/quotes\/[a-f0-9]{24}(\/[a-f0-9]{24})?$/i.test(path) &&
    (read || req.method === "PUT") &&
    can("discount")
  )
    return next();
  if (
    /^\/review-prices(\/[a-f0-9]{24}(\/history)?)?$/i.test(path) &&
    ["GET", "POST", "PUT"].includes(req.method) &&
    can("pricing")
  )
    return next();
  res
    .status(403)
    .json({ message: "This account does not have access to that operation." });
};
