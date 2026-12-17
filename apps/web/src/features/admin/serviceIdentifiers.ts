// Existing URLs and manually edited values remain under the administrator's control.
export function serviceIdentifiers(name: string) {
  const words =
    name
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? [];
  const slug = words.join("-").slice(0, 100).replace(/-+$/, "");
  const raw = words.join("_").toUpperCase();
  const code = (
    !raw ? "" : /^[A-Z]/.test(raw) && raw.length > 1 ? raw : "SERVICE_" + raw
  )
    .slice(0, 60)
    .replace(/_+$/, "");
  return { slug, code };
}
