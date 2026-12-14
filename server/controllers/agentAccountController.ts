// wahano-insurance/server/controllers/agentAccountController.ts
//
// The logged-in agent's payment accounts (bank accounts and UPI ids). Mounted under /api/agent.
//
//   GET    /api/agent/accounts              -> all accounts (account numbers are masked)
//   POST   /api/agent/accounts              -> add an account (the first one becomes active)
//   PATCH  /api/agent/accounts/:id/active   -> make this account the active one
//   DELETE /api/agent/accounts/:id          -> remove an account
import type { RequestHandler, Response } from "express";
import mongoose from "mongoose";

import { ROLES } from "../constants/roles.js";
import AgentAccount, {
  ACCOUNT_LIMITS,
  ACCOUNT_NUMBER_PATTERN,
  IFSC_PATTERN,
  UPI_PATTERN,
  type AgentAccountDocument,
} from "../models/AgentAccount.js";

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const isAgentRole = (role: string): boolean =>
  role === ROLES.ON_ROLE_AGENT || role === ROLES.OFF_ROLE_AGENT;

// "123456789012" -> "••••9012" (the full number is only shown to the admin who pays it)
const maskNumber = (value: string): string =>
  value ? `••••${value.slice(-4)}` : "";

const formatAccount = (account: AgentAccountDocument) => ({
  _id: account._id.toString(),
  type: account.type,
  holderName: account.holderName,
  bankName: account.bankName,
  accountNumberMasked: maskNumber(account.accountNumber),
  ifsc: account.ifsc,
  upiId: account.upiId,
  isActive: account.isActive,
  createdAt: account.createdAt,
});

const getAgentId = (req: Parameters<RequestHandler>[0], res: Response) => {
  const user = req.user;

  if (!user || !isAgentRole(user.role)) {
    res.status(403).json({ success: false, message: "Access denied." });
    return null;
  }

  return user._id;
};

// GET /api/agent/accounts
export const getMyAccounts: RequestHandler = async (req, res) => {
  try {
    const agentId = getAgentId(req, res);

    if (!agentId) return;

    const accounts = await AgentAccount.find({ agent: agentId }).sort({
      isActive: -1,
      createdAt: -1,
    });

    res
      .status(200)
      .json({ success: true, accounts: accounts.map(formatAccount) });
  } catch (error) {
    console.error("Get agent accounts error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/agent/accounts
// body (bank): { type: "bank", holderName, bankName, accountNumber, ifsc }
// body (upi):  { type: "upi",  holderName, upiId }
export const addMyAccount: RequestHandler = async (req, res) => {
  try {
    const agentId = getAgentId(req, res);

    if (!agentId) return;

    const body = asRecord(req.body);
    const type = readString(body["type"]);
    const holderName = readString(body["holderName"]);

    if (type !== "bank" && type !== "upi") {
      throw new ValidationError("Please choose Bank account or UPI.");
    }

    if (
      holderName.length < ACCOUNT_LIMITS.NAME_MIN ||
      holderName.length > ACCOUNT_LIMITS.NAME_MAX
    ) {
      throw new ValidationError("Please enter the account holder name.");
    }

    const fields = { bankName: "", accountNumber: "", ifsc: "", upiId: "" };

    if (type === "bank") {
      fields.bankName = readString(body["bankName"]);
      fields.accountNumber = readString(body["accountNumber"]).replace(
        /\s+/g,
        "",
      );
      fields.ifsc = readString(body["ifsc"]).toUpperCase();

      if (
        fields.bankName.length < 2 ||
        fields.bankName.length > ACCOUNT_LIMITS.BANK_NAME_MAX
      ) {
        throw new ValidationError("Please enter the bank name.");
      }

      if (!ACCOUNT_NUMBER_PATTERN.test(fields.accountNumber)) {
        throw new ValidationError("Account number must be 9 to 18 digits.");
      }

      if (!IFSC_PATTERN.test(fields.ifsc)) {
        throw new ValidationError(
          "Please enter a valid IFSC code (for example SBIN0001234).",
        );
      }
    } else {
      fields.upiId = readString(body["upiId"]);

      if (!UPI_PATTERN.test(fields.upiId)) {
        throw new ValidationError(
          "Please enter a valid UPI ID (for example name@upi).",
        );
      }
    }

    const existingAccounts = await AgentAccount.find({ agent: agentId });

    if (existingAccounts.length >= ACCOUNT_LIMITS.MAX_PER_AGENT) {
      throw new ValidationError(
        `You can save up to ${ACCOUNT_LIMITS.MAX_PER_AGENT} accounts. Remove one to add another.`,
      );
    }

    const isDuplicate = existingAccounts.some((account) =>
      type === "bank"
        ? account.type === "bank" &&
          account.accountNumber === fields.accountNumber &&
          account.ifsc === fields.ifsc
        : account.type === "upi" &&
          account.upiId.toLowerCase() === fields.upiId.toLowerCase(),
    );

    if (isDuplicate) {
      res
        .status(409)
        .json({ success: false, message: "This account is already added." });
      return;
    }

    const account = await AgentAccount.create({
      agent: agentId,
      type,
      holderName,
      ...fields,
      // The first account is active straight away
      isActive: existingAccounts.length === 0,
    });

    res.status(201).json({
      success: true,
      message: "Account added.",
      account: formatAccount(account),
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message:
          Object.values(error.errors)[0]?.message ?? "Invalid account details.",
      });
      return;
    }

    console.error("Add agent account error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// PATCH /api/agent/accounts/:id/active
export const setActiveAccount: RequestHandler = async (req, res) => {
  try {
    const agentId = getAgentId(req, res);

    if (!agentId) return;

    const id = String(req.params["id"]);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid account." });
      return;
    }

    const account = await AgentAccount.findOne({ _id: id, agent: agentId });

    if (!account) {
      res.status(404).json({ success: false, message: "Account not found." });
      return;
    }

    if (!account.isActive) {
      // Switch off the old one first, so there is never more than one active account
      await AgentAccount.updateMany(
        { agent: agentId, isActive: true },
        { isActive: false },
      );

      account.isActive = true;
      await account.save();
    }

    res.status(200).json({
      success: true,
      message: "Active account updated.",
      account: formatAccount(account),
    });
  } catch (error) {
    console.error("Set active account error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// DELETE /api/agent/accounts/:id
export const deleteMyAccount: RequestHandler = async (req, res) => {
  try {
    const agentId = getAgentId(req, res);

    if (!agentId) return;

    const id = String(req.params["id"]);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid account." });
      return;
    }

    const deleted = await AgentAccount.findOneAndDelete({
      _id: id,
      agent: agentId,
    });

    if (!deleted) {
      res.status(404).json({ success: false, message: "Account not found." });
      return;
    }

    res.status(200).json({ success: true, message: "Account removed." });
  } catch (error) {
    console.error("Delete agent account error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
