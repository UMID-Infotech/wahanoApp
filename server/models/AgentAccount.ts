// wahano-insurance/server/models/AgentAccount.ts
//
// Payment accounts an agent (on-role / off-role) adds so the admin knows where to send the
// commission. Stored in the "agentaccounts" collection.
//
//   type  "bank" -> holderName, bankName, accountNumber, ifsc
//         "upi"  -> holderName, upiId
//   isActive  an agent can add many accounts but only ONE is active: the active account is the
//             one used when a withdrawal is requested.

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export const ACCOUNT_TYPES = ["bank", "upi"] as const;

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_LIMITS = Object.freeze({
  MAX_PER_AGENT: 10,
  NAME_MIN: 2,
  NAME_MAX: 100,
  BANK_NAME_MAX: 100,
});

export const ACCOUNT_NUMBER_PATTERN = /^[0-9]{9,18}$/;
export const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9]{2,64}$/;

export interface IAgentAccount {
  agent: Types.ObjectId;
  type: AccountType;
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type AgentAccountModel = Model<IAgentAccount>;

export type AgentAccountDocument = HydratedDocument<IAgentAccount>;

const agentAccountSchema = new mongoose.Schema<
  IAgentAccount,
  AgentAccountModel
>(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      required: true,
      enum: { values: ACCOUNT_TYPES, message: "Invalid account type." },
    },

    holderName: {
      type: String,
      required: [true, "Account holder name is required."],
      trim: true,
      minlength: ACCOUNT_LIMITS.NAME_MIN,
      maxlength: ACCOUNT_LIMITS.NAME_MAX,
    },

    bankName: {
      type: String,
      trim: true,
      maxlength: ACCOUNT_LIMITS.BANK_NAME_MAX,
      default: "",
    },

    accountNumber: { type: String, trim: true, default: "" },

    ifsc: { type: String, trim: true, uppercase: true, default: "" },

    upiId: { type: String, trim: true, default: "" },

    isActive: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "agentaccounts",
  },
);

// An agent can never have two active accounts
agentAccountSchema.index(
  { agent: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
    name: "one_active_account_per_agent",
  },
);

const AgentAccount = mongoose.model<IAgentAccount, AgentAccountModel>(
  "AgentAccount",
  agentAccountSchema,
);

export default AgentAccount;
