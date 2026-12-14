// wahano-insurance/server/controllers/adminWithdrawalController.ts
//
// Withdrawal requests made by agents (on-role and off-role). Mounted under /api/admin.
//
//   GET   /api/admin/withdrawals              -> every request, newest first, with the agent, their
//                                                role, the sale and the account to pay
//   PATCH /api/admin/withdrawals/:id/status   -> body { status: "paid", transactionId }: after paying
//                                                the agent (manually or any other way) the admin
//                                                marks the request as paid and enters the payment's
//                                                transaction ID. Only "pending" can become "paid".
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import Withdrawal, { TRANSACTION_ID_PATTERN } from "../models/Withdrawal.js";

interface PopulatedWithdrawal {
  _id: mongoose.Types.ObjectId;
  amount: number;
  status: "pending" | "paid" | "rejected";
  transactionId?: string;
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

    let pendingCount = 0;
    let pendingAmount = 0;
    let paidAmount = 0;

    const rows = withdrawals.map((item) => {
      if (item.status === "pending") {
        pendingCount += 1;
        pendingAmount += item.amount;
      }

      if (item.status === "paid") paidAmount += item.amount;

      return {
        _id: item._id.toString(),
        amount: item.amount,
        status: item.status,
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
      summary: { pendingCount, pendingAmount, paidAmount },
      withdrawals: rows,
    });
  } catch (error) {
    console.error("Get withdrawals error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// PATCH /api/admin/withdrawals/:id/status   body: { status: "paid", transactionId }
export const updateWithdrawalStatus: RequestHandler = async (req, res) => {
  try {
    const id = String(req.params["id"]);

    if (!mongoose.isValidObjectId(id)) {
      res
        .status(400)
        .json({ success: false, message: "Invalid withdrawal request." });
      return;
    }

    const body: Record<string, unknown> =
      typeof req.body === "object" && req.body !== null
        ? (req.body as Record<string, unknown>)
        : {};
    const status = String(body["status"] ?? "");
    const transactionId = String(body["transactionId"] ?? "").trim();

    if (status !== "paid") {
      res.status(400).json({
        success: false,
        message: 'Status can only be changed to "paid".',
      });
      return;
    }

    if (!TRANSACTION_ID_PATTERN.test(transactionId)) {
      res.status(400).json({
        success: false,
        message:
          "Please enter the transaction ID (3 to 100 letters, numbers or . _ - / with no spaces).",
      });
      return;
    }

    // Only a pending request can be marked as paid (checked and changed in one step)
    const updated = await Withdrawal.findOneAndUpdate(
      { _id: id, status: "pending" },
      { status: "paid", processedAt: new Date(), transactionId },
      { new: true },
    );

    if (!updated) {
      const existing = await Withdrawal.exists({ _id: id });

      res.status(existing ? 409 : 404).json({
        success: false,
        message: existing
          ? "Only a pending request can be marked as paid."
          : "Withdrawal request not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Marked as paid.",
      withdrawal: {
        _id: updated._id.toString(),
        status: updated.status,
        transactionId: updated.transactionId,
        processedAt: updated.processedAt,
      },
    });
  } catch (error) {
    console.error("Update withdrawal status error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
