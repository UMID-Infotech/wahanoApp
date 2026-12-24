import type { MobileFaq } from "../api/supportApi";

// null is All. The API reserves an empty service code for General.
export function faqCategories(rows: MobileFaq[]) {
  const categories = new Map<string | null, string>([[null, "All"]]);
  for (const row of rows) {
    categories.set(
      row.serviceCode ?? "",
      row.serviceName || row.serviceCode || "General",
    );
  }
  return categories;
}

export function filterFaqs(
  rows: MobileFaq[],
  code: string | null,
  search: string,
) {
  const term = search.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (code === null || (row.serviceCode ?? "") === code) &&
      (!term ||
        [row.question, row.answer, row.serviceName].some((value) =>
          value?.toLowerCase().includes(term),
        )),
  );
}
