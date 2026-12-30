import User from "../users/User.js";
import { partnerNotice } from "../notifications/partner.js";
import { partnerSales } from "../agents/agentCommission.js";
import { Commission } from "../finance/models.js";
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import Withdrawal, { TRANSACTION_ID_PATTERN } from "./Withdrawal.js";

interface PopulatedWithdrawal {
  _id: mongoose.Types.ObjectId;
  amount: number;
  status: "approved" | "pending" | "paid" | "rejected";
  transactionId?: string;
  attempt?: number;
  reason?: string;
  remarks?: string;
  approvedAt?: Date;
  paidAt?: Date;
  requestedAt: Date;
  processedAt: Date | null;
  account: {
    type: "bank" | "upi";
    holderName: string;
    bankName: string;
    accountNumber: string;
    ifsc: string;
    upiId: string;
  } | null;
  agent: {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone?: string;
    role: string;
  } | null;
  application: {
    _id: mongoose.Types.ObjectId;
    applicationNumber: string;
    driver: { name: string };
    plan: { name: string };
  } | null;
}

// GET /api/admin/withdrawals
export const getWithdrawals: RequestHandler = async (_req, res) => {
  try {
    const withdrawals = await Withdrawal.find()
      .sort({ requestedAt: -1 })
      .populate("agent", "name email phone role")
      .populate("application", "applicationNumber driver.name plan.name")
      .lean<PopulatedWithdrawal[]>();

    let approvedAmount = 0;
    let pendingCount = 0;
    let pendingAmount = 0;
    let paidAmount = 0;

    const rows = withdrawals.map((item) => {
      if (item.status === "approved") approvedAmount += item.amount;
      if (item.status === "pending") {
        pendingCount += 1;
        pendingAmount += item.amount;
      }

      if (item.status === "paid") paidAmount += item.amount;

      return {
        _id: item._id.toString(),
        amount: item.amount,
        status: item.status,
        attempt: item.attempt ?? 1,
        reason: item.reason,
        remarks: item.remarks,
        approvedAt: item.approvedAt,
        paidAt: item.paidAt,
        transactionId: item.transactionId ?? "",
        requestedAt: item.requestedAt,
        processedAt: item.processedAt,
        agent: item.agent
          ? {
              _id: item.agent._id.toString(),
              name: item.agent.name,
              email: item.agent.email,
              phone: item.agent.phone ?? "",
              role: item.agent.role,
            }
          : null,
        sale: item.application
          ? {
              applicationNumber: item.application.applicationNumber,
              driverName: item.application.driver.name,
              planName: item.application.plan.name,
            }
          : null,
        account: item.account,
      };
    });

    res.status(200).json({
      success: true,
      summary: { approvedAmount, pendingCount, pendingAmount, paidAmount },
      withdrawals: rows,
    });
  } catch (error) {
    console.error("Get withdrawals error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

export const updateWithdrawalStatus: RequestHandler = async (req, res) => {
  const id = req.params["id"];
  const { status, attempt, paidAt } = req.body ?? {};
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const reason = text(req.body?.reason),
    transactionId = text(req.body?.transactionId),
    remarks = text(req.body?.remarks);
  const paying = status === "paid",
    reject = status === "rejected",
    now = new Date();
  if (
    !mongoose.isObjectIdOrHexString(id) ||
    (!paying && !reject && status !== "approved") ||
    (reject && (!reason || reason.length > 500)) ||
    remarks.length > 500 ||
    (paying && !TRANSACTION_ID_PATTERN.test(transactionId))
  ) {
    res
      .status(400)
      .json({ message: "Check status, rejection reason or transaction ID." });
    return;
  }
  const record = await Withdrawal.findById(id);
  if (!record) {
    res.status(404).json({ message: "Withdrawal not found." });
    return;
  }
  const expected = paying ? "approved" : "pending";
  if (record.status !== expected || attempt !== (record.attempt ?? 1)) {
    res.status(409).json({ message: "Request changed. Refresh the list." });
    return;
  }
  const partner = await User.findById(record.agent);
  if (!partner) {
    res.status(409).json({ message: "Partner unavailable." });
    return;
  }
  const sale = reject
    ? null
    : (await partnerSales([partner])).find((s) =>
        s._id.equals(record.application),
      );
  const ledger = sale?.receipt
    ? await Commission.findOne({
        payment: sale.receipt._id,
        partner: partner._id,
      })
    : null;
  if (
    !reject &&
    (!sale ||
      !record.account ||
      sale.commission.amount == null ||
      sale.commission.amount <= 0 ||
      !Number.isFinite(sale.commission.amount) ||
      sale.commission.amount !== record.amount ||
      (ledger &&
        (ledger.status === "paid" ||
          ledger.amountPaise !== Math.round(record.amount * 100))))
  ) {
    res.status(409).json({
      message:
        "Verify the payment, commission amount and payout account before approval.",
    });
    return;
  }
  const date = paying && typeof paidAt === "string" ? new Date(paidAt) : now;
  if (
    paying &&
    (!Number.isFinite(+date) ||
      date > now ||
      date < record.requestedAt ||
      date < (record.approvedAt ?? record.requestedAt))
  ) {
    res.status(400).json({
      message: "Payment must be after approval and cannot be in the future.",
    });
    return;
  }
  if (
    paying &&
    (await Withdrawal.exists({ status: "paid", transactionId }).collation({
      locale: "en",
      strength: 2,
    }))
  ) {
    res.status(409).json({ message: "Transaction ID already recorded." });
    return;
  }
  const fields = paying
    ? {
        status,
        transactionId,
        paymentKey: transactionId.toUpperCase(),
        remarks,
        processedAt: now,
        paidAt: date,
      }
    : reject
      ? { status, reason, processedAt: now }
      : { status, approvedAt: now };
  try {
    const updated = await Withdrawal.findOneAndUpdate(
      {
        _id: id,
        status: expected,
        requestedAt: record.requestedAt,
        amount: record.amount,
      },
      { $set: fields },
      { returnDocument: "after", runValidators: true },
    );
    if (!updated) {
      res.status(409).json({ message: "Request already updated." });
      return;
    }
    res.locals.change = {
      subjectId: updated._id,
      target: partner.name,
      action: status,
      before: { status: expected },
      after: {
        status,
        amount: record.amount,
        attempt,
        reason: reject ? reason : undefined,
      },
    };
    if (ledger)
      await Commission.updateOne(
        { _id: ledger._id, status: "pending" },
        {
          $set: {
            withdrawal: updated._id,
            status: paying ? "paid" : "pending",
          },
        },
      ).catch(() => console.error("Commission sync failed", updated.id));
    await partnerNotice(
      partner,
      "withdrawal." + status,
      id + "-" + attempt,
      "Withdrawal " + status,
      "Your ₹" +
        updated.amount +
        " withdrawal was " +
        status +
        "." +
        (reject
          ? " Reason: " + reason
          : paying
            ? " Reference: " + transactionId
            : ""),
    );
    res.json({ success: true, status });
  } catch (e) {
    if ((e as { code?: number }).code !== 11000) throw e;
    res.status(409).json({ message: "Transaction ID already recorded." });
  }
};
