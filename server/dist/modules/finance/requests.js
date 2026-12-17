import { alertAdmin } from "../notifications/business.js";
import express from "express";
import { createHash } from "node:crypto";
import { env } from "../../config/env.js";
import * as razorpay from "../../integrations/razorpay/razorpayService.js";
import { Request as Bill, Payment } from "./models.js";
import { Notification } from "../operations/models.js";
import { isRestricted } from "../operations/accessPolicy.js";
import { activeRules } from "../rules/rules.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
export const adminRequests = express.Router();
export const driverRequests = express.Router();
const valid = (s) => typeof s === "string" && /^[a-f0-9]{24}$/.test(s);
const available = {
    isActive: true,
    purchaseEnabled: { $ne: false },
    comingSoon: { $ne: true },
};
const active = { role: "driver", status: "active", blockedAt: null };
const event = (status, actor, note) => ({
    status,
    actor,
    note,
    at: new Date(),
});
async function notify(b) {
    const id = createHash("sha256")
        .update("request:" + b.id + ":" + b.status)
        .digest("hex")
        .slice(0, 24);
    const body = "Payment request · ₹" +
        (b.amountPaise / 100).toFixed(2) +
        " · " +
        b.purpose +
        " · " +
        b.status;
    await Notification.updateOne({ _id: id }, {
        $setOnInsert: {
            user: b.driver,
            event: b.status === "pending"
                ? "payment_request"
                : "payment_request_" + b.status,
            request: b._id,
            body,
        },
    }, { upsert: true });
}
for (const router of [adminRequests, driverRequests]) {
    router.use((_req, res, next) => {
        res.set("Cache-Control", "private, no-store");
        next();
    });
    router.param("id", (_req, res, next, id) => {
        if (valid(id))
            next();
        else
            res.status(400).json({ message: "Invalid request." });
    });
}
const list = async (req, res) => {
    const driver = req.user.role === "driver" ? req.user._id : undefined;
    const rows = await Bill.find(driver ? { driver } : {})
        .select("driver service purpose amountPaise status instructions createdAt history.at history.status history.note history.paymentId history.orderId orderReady")
        .populate("service", "name")
        .sort({ createdAt: -1 })
        .lean();
    if (driver) {
        const notifications = await Notification.find({
            user: driver,
            request: { $ne: null },
        })
            .select("request event body createdAt readAt")
            .sort({ createdAt: -1 })
            .lean();
        res.json({ rows, notifications });
        return;
    }
    const [drivers, services, existing] = await Promise.all([
        User.find(active).select("name phone").sort({ name: 1 }).lean(),
        Service.find(available).select("name").lean(),
        Payment.distinct("request", { request: { $ne: null } }),
    ]);
    const ordered = new Set(existing.map(String));
    res.json({
        rows: rows.map((r) => ({
            ...r,
            orderReady: r.orderReady || ordered.has(String(r._id)),
        })),
        drivers,
        services,
    });
};
adminRequests.get("/", list);
driverRequests.get("/", list);
adminRequests.post("/", async (req, res) => {
    const { driver, service, amountPaise, purpose, instructions = "", requestKey, } = req.body ?? {};
    if (!valid(driver) ||
        !valid(service) ||
        !Number.isSafeInteger(amountPaise) ||
        amountPaise <= 0 ||
        typeof purpose !== "string" ||
        !purpose.trim() ||
        purpose.length > 150 ||
        typeof instructions !== "string" ||
        instructions.length > 1000 ||
        typeof requestKey !== "string" ||
        !/^[a-zA-Z0-9_-]{16,80}$/.test(requestKey)) {
        res.status(400).json({
            message: "Choose a driver, service, positive amount and purpose.",
        });
        return;
    }
    const user = await User.findOne({ _id: driver, ...active }).select("phone");
    if (!user ||
        (await isRestricted(user.phone)) ||
        !(await Service.exists({ _id: service, ...available }))) {
        res.status(409).json({ message: "Driver or service unavailable." });
        return;
    }
    const actor = req.user._id;
    const key = String(actor) + ":" + requestKey;
    const values = {
        driver,
        service,
        amountPaise,
        purpose: purpose.trim(),
        instructions: instructions.trim(),
    };
    const bill = await Bill.findOneAndUpdate({ requestKey: key }, {
        $setOnInsert: {
            ...values,
            status: "pending",
            requestedBy: actor,
            history: [event("pending", actor, "Requested")],
        },
    }, { upsert: true, returnDocument: "after", runValidators: true }).orFail();
    if (Object.entries(values).some(([k, v]) => String(bill.get(k)) !== String(v))) {
        res.status(409).json({ message: "Request key already used." });
        return;
    }
    await notify(bill);
    res.locals.change = {
        subjectId: bill._id,
        target: bill.id,
        after: { status: bill.status, amountPaise },
    };
    res.json({ id: bill.id, status: bill.status });
});
adminRequests.post("/:id/cancel", async (req, res) => {
    const id = req.params.id;
    // Once an order is payable, cancelling locally cannot revoke the gateway order.
    if (!(await Payment.exists({ request: id }))) {
        const bill = await Bill.findOneAndUpdate({
            _id: id,
            status: "pending",
            orderReady: { $ne: true },
            orderingUntil: null,
        }, {
            $set: { status: "cancelled" },
            $push: {
                history: event("cancelled", req.user._id, "Cancelled before checkout"),
            },
        }, { returnDocument: "after" });
        if (bill) {
            await notify(bill);
            res.json({ status: bill.status });
            return;
        }
    }
    res.status(409).json({
        message: "Only pending requests without a gateway order can be cancelled.",
    });
});
// Keep the provider boundary injectable for isolated, offline contract tests.
export function checkoutRoutes(gateway) {
    const router = express.Router();
    router.param("id", (_req, res, next, id) => {
        if (valid(id))
            next();
        else
            res.status(400).json({ message: "Invalid request." });
    });
    router.post("/:id/order", async (req, res) => {
        const driver = req.user._id, id = req.params.id;
        const bill = await Bill.findOne({
            _id: id,
            driver,
            status: { $in: ["pending", "failed"] },
        });
        if (!bill) {
            res.status(404).json({ message: "Request unavailable." });
            return;
        }
        if (!gateway.isRazorpayConfigured()) {
            res.status(503).json({ message: "Payment gateway unavailable." });
            return;
        }
        const service = await Service.findOne({ _id: bill.service, ...available });
        if (!service || (await isRestricted(req.user.phone))) {
            res.status(409).json({ message: "Checkout unavailable." });
            return;
        }
        let p = await Payment.findOne({ request: id });
        if (!p) {
            const rule = await activeRules("wallet");
            if (!rule.id) {
                res.status(409).json({ message: "Service rules unavailable." });
                return;
            }
            const lease = new Date(Date.now() + 120000);
            const claimed = await Bill.findOneAndUpdate({
                _id: id,
                driver,
                status: "pending",
                orderReady: { $ne: true },
                $or: [
                    { orderingUntil: null },
                    { orderingUntil: { $lt: new Date() } },
                ],
            }, { $set: { orderingUntil: lease } });
            if (!claimed) {
                res
                    .status(409)
                    .json({ message: "Checkout already started. Refresh requests." });
                return;
            }
            try {
                const order = await gateway.createRazorpayOrder({
                    amountInPaise: bill.amountPaise,
                    receipt: "req_" + id,
                });
                if (!order.id ||
                    order.amount !== bill.amountPaise ||
                    order.currency !== "INR")
                    throw new Error("Invalid order");
                // A stable ledger ID prevents a second payable record after a lost response.
                p = await Payment.create({
                    _id: bill._id,
                    request: bill._id,
                    driver,
                    service: bill.service,
                    source: "direct",
                    rules: rule.id,
                    gateway: "razorpay",
                    orderId: order.id,
                    status: "pending",
                    pricePaise: bill.amountPaise,
                    amountPaise: bill.amountPaise,
                    discountPaise: 0,
                    walletPaise: 0,
                    taxPaise: 0,
                    costPaise: 0,
                    commissionPaise: 0,
                });
                await Bill.updateOne({ _id: id, orderReady: { $ne: true } }, {
                    $unset: { orderingUntil: 1 },
                    $set: { orderReady: true },
                    $push: {
                        history: {
                            ...event("pending", driver, "Checkout opened"),
                            orderId: order.id,
                        },
                    },
                });
            }
            catch {
                await Bill.updateOne({ _id: id, orderingUntil: lease }, {
                    $unset: { orderingUntil: 1 },
                    $push: { history: event("pending", driver, "Order unavailable") },
                });
                res
                    .status(502)
                    .json({ message: "Unable to open order. Refresh and retry." });
                return;
            }
        }
        if (!["pending", "failed"].includes(p.status) ||
            String(p.driver) !== String(driver) ||
            String(p.service) !== String(bill.service) ||
            p.amountPaise !== bill.amountPaise ||
            p.gateway !== "razorpay") {
            res.status(409).json({ message: "Order unavailable." });
            return;
        }
        res.json({
            orderId: p.orderId,
            keyId: env.RAZORPAY_KEY_ID,
            amount: p.amountPaise,
            currency: "INR",
        });
    });
    router.post("/:id/verify", async (req, res) => {
        const driver = req.user._id, id = req.params.id;
        const { razorpayOrderId: orderId, razorpayPaymentId: paymentId, razorpaySignature: signature, } = req.body ?? {};
        if (typeof orderId !== "string" ||
            typeof paymentId !== "string" ||
            !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
            typeof signature !== "string" ||
            !gateway.isValidPaymentSignature(orderId, paymentId, signature)) {
            res.status(400).json({ message: "Invalid payment signature." });
            return;
        }
        const b = await Bill.findOne({
            _id: id,
            driver,
            status: { $ne: "cancelled" },
        });
        const p = b &&
            (await Payment.findOne({
                request: id,
                driver,
                orderId,
                service: b.service,
                amountPaise: b.amountPaise,
                gateway: "razorpay",
            }));
        if (!p || !b) {
            res.status(404).json({ message: "Order unavailable." });
            return;
        }
        let status = "paid";
        if (p.status === "successful") {
            if (p.paymentId !== paymentId || !p.verifiedAt) {
                res.status(409).json({ message: "Payment mismatch." });
                return;
            }
        }
        else {
            let result;
            try {
                result = await gateway.fetchRazorpayPayment(paymentId);
                // Never call capture until the gateway confirms ownership, currency and amount.
                if (result.status === "authorized" &&
                    result.id === paymentId &&
                    result.order_id === orderId &&
                    result.currency === "INR" &&
                    result.amount === b.amountPaise) {
                    const until = new Date(Date.now() + 120000);
                    const lease = await Bill.findOneAndUpdate({
                        _id: b._id,
                        driver,
                        status: { $in: ["pending", "failed"] },
                        $or: [
                            { capturingUntil: null },
                            { capturingUntil: { $lt: new Date() } },
                        ],
                    }, { $set: { capturingUntil: until } });
                    if (!lease) {
                        res
                            .status(409)
                            .json({ message: "Check the current payment status." });
                        return;
                    }
                    try {
                        const current = await gateway.fetchRazorpayPayment(paymentId);
                        result =
                            current.status === "authorized" &&
                                current.id === paymentId &&
                                current.order_id === orderId &&
                                current.amount === b.amountPaise &&
                                current.currency === "INR"
                                ? await gateway.captureRazorpayPayment(paymentId, b.amountPaise)
                                : current;
                    }
                    finally {
                        await Bill.updateOne({ _id: id, capturingUntil: until }, { $unset: { capturingUntil: 1 } });
                    }
                }
            }
            catch {
                res
                    .status(502)
                    .json({ message: "Verification unavailable. Retry later." });
                return;
            }
            if (result.id !== paymentId ||
                result.order_id !== orderId ||
                result.currency !== "INR" ||
                result.amount !== b.amountPaise ||
                !["captured", "failed"].includes(result.status)) {
                res.status(409).json({ message: "Payment not confirmed." });
                return;
            }
            status = result.status === "captured" ? "paid" : "failed";
            const updated = await Payment.updateOne({ _id: p._id, status: { $in: ["pending", "failed"] } }, {
                $set: status === "paid"
                    ? { status: "successful", paymentId, verifiedAt: new Date() }
                    : { status: "failed" },
            });
            if (!updated.matchedCount &&
                !(await Payment.exists({
                    _id: p._id,
                    status: "successful",
                    paymentId,
                    verifiedAt: { $ne: null },
                }))) {
                res.status(409).json({ message: "Payment changed. Refresh." });
                return;
            }
        }
        const changed = await Bill.findOneAndUpdate({
            _id: id,
            driver,
            status: { $in: ["pending", "failed"] },
            ...(status === "failed"
                ? { "history.paymentId": { $ne: paymentId } }
                : {}),
        }, {
            $set: { status },
            $push: {
                history: {
                    paymentId,
                    orderId,
                    ...event(status, driver, status === "paid"
                        ? "Verified capture"
                        : "Gateway confirmed failure"),
                },
            },
        }, { returnDocument: "after" });
        const latest = changed ?? (await Bill.findById(id).orFail());
        if (changed)
            await alertAdmin("request." + status, String(id) + ":" + paymentId, status === "paid"
                ? "Payment request verified"
                : "Payment request failed", "Payments · Request " +
                id +
                " · ₹" +
                (latest.amountPaise / 100).toFixed(2), { service: latest.service });
        await notify(latest);
        res.json({ status: latest.status });
    });
    return router;
}
driverRequests.use(checkoutRoutes(razorpay));
//# sourceMappingURL=requests.js.map