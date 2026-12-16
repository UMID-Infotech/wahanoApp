import { enqueueEmail } from "./email.js";
import { settings } from "./settings.js";
// Send only to the account attached to the event. Recheck ownership at delivery.
export async function partnerNotice(
  user: { _id: unknown; email: string },
  event: string,
  key: string,
  title: string,
  summary: string,
  notifyAdmin = false,
) {
  if (settings.mode === "disabled") return;
  const at = new Date();
  try {
    if (notifyAdmin)
      await enqueueEmail(
        {
          event: "admin." + event,
          key,
          title,
          summary: "Review the new request in the Wahano admin panel.",
          at,
        },
        settings,
      );
    if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(user.email))
      await enqueueEmail(
        { event: "partner." + event, key, title, summary, at },
        { mode: settings.mode, recipients: [user.email] },
        String(user._id),
      );
  } catch {
    console.error(
      "[notifications] Partner notice could not be queued",
      event,
      key,
    );
  }
}
