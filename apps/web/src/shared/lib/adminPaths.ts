// Router paths stay stable for guards, role redirects and sidebar matching.
const prefix = "/wahano/admin";
const auth = new Set(["/login", "/forgot-password", "/reset-password"]);
const normalize = (path: string) => path.replace(/\/+$/, "") || "/";

export function internalPath(path: string) {
  const clean = normalize(path);
  if (clean === "/wahano-safar-suraksha/login") return "/login";
  if (clean === prefix) return "/admin/dashboard";
  if (!clean.startsWith(prefix + "/")) return path;
  const suffix = clean.slice(prefix.length);
  return auth.has(suffix) ? suffix : "/admin" + suffix;
}

export function publicPath(path: string) {
  const clean = normalize(path);
  if (auth.has(clean)) return prefix + clean;
  if (clean === "/admin") return prefix + "/dashboard";
  if (clean.startsWith("/admin/")) return "/wahano" + clean;
  return path;
}
