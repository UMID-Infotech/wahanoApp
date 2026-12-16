//
// An agent's request to withdraw the commission of ONE sale (one Safar Suraksha plan bought with the
// agent's referral code). Stored in the "withdrawals" collection.
//
//   agent        the agent (User) asking for the money
//   application  the sale (SafarSurakshaApplication) the commission is for — one request per sale
//   amount       the commission at the time of the request (rupees)
//   account      a copy of the agent's active payment account at the time of the request, so the
//                admin pays the account the agent chose even if it is changed or deleted later
//   status       "pending" (waiting for the admin) | "paid" | "rejected"
//   transactionId  the payment reference (UTR / UPI / bank transaction id) the admin enters when
//                  marking the request as paid; empty until then
//
// A rejected request can be requested again.

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

// Letters, digits and . _ - / (3 to 100 characters), e.g. "UTR123456789012" or "4231/AB-77"
export const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/]{2,99}$/;

export const WITHDRAWAL_STATUSES = [
  "pending",
  "approved",
  "paid",
  "rejected",
] as const;

export type WithdrawalStatus = (typeof WITHDRAWAL_STATUSES)[number];

export interface WithdrawalAccount {
  type: "bank" | "upi";
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  upiId: string;
}

export interface IWithdrawal {
  agent: Types.ObjectId;
  application: Types.ObjectId;
  amount: number;
  account: WithdrawalAccount | null;
  status: WithdrawalStatus;
  approvedAt?: Date | null;
  paidAt?: Date | null;
  reason?: string;
  remarks?: string;
  attempt?: number;
  previous?: { requestedAt: Date; processedAt: Date | null; reason: string }[];
  paymentKey?: string;
  transactionId: string;
  requestedAt: Date;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type WithdrawalModel = Model<IWithdrawal>;

export type WithdrawalDocument = HydratedDocument<IWithdrawal>;

const withdrawalSchema = new mongoose.Schema<IWithdrawal, WithdrawalModel>(
  {
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SafarSurakshaApplication",
      required: true,
      unique: true,
    },

    amount: { type: Number, required: true, min: 1 },

    account: {
      type: new mongoose.Schema(
        {
          type: { type: String, enum: ["bank", "upi"], required: true },
          holderName: { type: String, required: true, trim: true },
          bankName: { type: String, trim: true, default: "" },
          accountNumber: { type: String, trim: true, default: "" },
          ifsc: { type: String, trim: true, default: "" },
          upiId: { type: String, trim: true, default: "" },
        },
        { _id: false },
      ),
      default: null,
    },

    status: {
      type: String,
      enum: { values: WITHDRAWAL_STATUSES, message: "Invalid status." },
      default: "pending",
      index: true,
    },

    approvedAt: Date,
    paidAt: Date,
    reason: String,
    remarks: String,
    attempt: { type: Number, default: 1 },
    previous: [
      { requestedAt: Date, processedAt: Date, reason: String, _id: false },
    ],
    paymentKey: { type: String, unique: true, sparse: true },
    transactionId: { type: String, trim: true, maxlength: 100, default: "" },

    requestedAt: { type: Date, default: Date.now },

    processedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "withdrawals",
  },
);

const Withdrawal = mongoose.model<IWithdrawal, WithdrawalModel>(
  "Withdrawal",
  withdrawalSchema,
);

export default Withdrawal;
