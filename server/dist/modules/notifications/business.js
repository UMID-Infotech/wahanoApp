import { enqueueEmail } from "./email.js";
import { settings } from "./settings.js";
import Service from "../services/Service.js";
export const safar = { code: "SAFAR_SURAKSHA" };
export const review = { code: "REVIEW_RATING" };
export async function alertAdmin(event, key, title, summary, context = {}, channel = settings) {
    if (channel.mode === "disabled")
        return;
    try {
        const item = context.name
            ? undefined
            : context.service || context.code
                ? await Service.findOne(context.service ? { _id: context.service } : { code: context.code })
                    .select("name")
                    .lean()
                : undefined;
        const name = context.name ||
            item?.name ||
            (context.code === "SAFAR_SURAKSHA"
                ? "Wahano Safar Suraksha"
                : context.code === "REVIEW_RATING"
                    ? "Wahano Review & Rating"
                    : context.service
                        ? "Service " + String(context.service)
                        : "");
        await enqueueEmail({
            event: "admin." + event,
            key,
            title: name ? name + " · " + title : title,
            summary,
            at: new Date(),
        }, channel);
    }
    catch {
        console.error("[notifications] Unable to queue admin alert", event);
    }
}
export async function purchase(key, context, amount, commission, paid, channel = settings) {
    if (channel.mode === "disabled" ||
        !Number.isSafeInteger(amount) ||
        amount < 0 ||
        paid !== amount > 0)
        return;
    const reference = "Order " + key;
    if (paid)
        await alertAdmin("payment.verified", key, "Payment verified", reference + " · ₹" + (amount / 100).toFixed(2), context, channel);
    await alertAdmin("purchase.confirmed", key, paid ? "Purchase confirmed" : "Free purchase confirmed", reference, context, channel);
    if (paid && commission > 0)
        await alertAdmin("commission.earned", key, "Partner commission earned", reference + " · ₹" + (commission / 100).toFixed(2), context, channel);
}
//# sourceMappingURL=business.js.map