export type BusinessEvent = {
  key: string;
  event: string;
  title: string;
  summary: string;
  at: Date;
};
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function renderEmail({
  title,
  summary,
  at,
  brand = "WAHANO",
}: Pick<BusinessEvent, "title" | "summary" | "at"> & { brand?: string }) {
  const heading = title.replace(/[\r\n]+/g, " ").trim();
  const time =
    at.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }) + " IST";
  return {
    subject: brand + " | " + heading,
    text: [heading, summary, time, brand + " · Notifications"].join("\n\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#F4F7FC;font:16px Arial,sans-serif;color:#0B183B;padding:24px 8px">
 <div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">
 <div style="background:#102E91;color:#fff;font-weight:bold;padding:22px 26px;letter-spacing:2px">${escape(brand)}</div>
 <div style="padding:26px"><p style="font-size:13px;color:#2455E6;margin:0">${escape(brand)} notification</p>
 <h1 style="font-size:23px;margin:12px 0">${escape(heading)}</h1>
 <p style="line-height:1.6">${escape(summary)}</p>
 <p style="font-size:13px;border-top:1px solid #DBE5FF;padding-top:16px">${escape(time)}</p></div></div></body></html>`,
  };
}
