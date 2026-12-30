import type { GlobalTerms, TermText } from "@/shared/api/website";
import type { apiRequest } from "@/shared/api/api";

const path = "/api/admin/global-terms";
export async function fetchTerms(request: typeof apiRequest, before?: number) {
  const { history } = await request<{ history: GlobalTerms[] }>(
    path + (before ? "?before=" + before : ""),
  );
  if (!Array.isArray(history))
    throw Error("Unable to load the version history.");
  return history;
}
export async function saveAndVerifyTerms(
  request: typeof apiRequest,
  baseVersion: number,
  draft: TermText,
) {
  const text = {
    en: draft.en.trim(),
    hi: draft.hi.trim(),
    hinglish: draft.hinglish.trim(),
  };
  if (!text.en || Object.values(text).some((t) => t.length > 30000))
    throw Error(
      "Enter English terms and keep each language within 30,000 characters.",
    );
  const { current } = await request<{ current: GlobalTerms }>(path, {
    method: "PUT",
    body: { ...text, baseVersion },
  });
  if (
    current?._id !== baseVersion + 1 ||
    current.en !== text.en ||
    current.hi !== text.hi ||
    current.hinglish !== text.hinglish
  )
    throw Error("Unexpected save response. Reload before retrying.");
  const history = await fetchTerms(request);
  const saved = history[0];
  if (
    saved?._id !== current._id ||
    saved.en !== text.en ||
    saved.hi !== text.hi ||
    saved.hinglish !== text.hinglish
  )
    throw Error(
      "Unable to confirm the current version. Reload before retrying.",
    );
  return history;
}
