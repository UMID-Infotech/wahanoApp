//
// One collection for staff, partners and drivers.
// Shared fields live at the top level; role-specific data lives in small nested
// objects (`agentProfile`, `driverProfile`) so we avoid four near-identical
// collections and can log in every role through the same endpoint.

import bcrypt from "bcryptjs";
import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

import {
  ROLE_VALUES,
  USER_STATUS,
  USER_STATUS_VALUES,
  VEHICLE_TYPE_VALUES,
  type Role,
  type UserStatus,
  type VehicleType,
} from "../../constants/roles.js";

export interface IUser {
  blockedAt?: Date;
  priorStatus?: UserStatus;
  blockReason?: string;
  sessionVersion?: number;
  checkoutGrantHash?: string;
  checkoutGrantExpiresAt?: Date;
  checkoutGrantVersion?: number;
  sessionsInvalidBefore?: Date;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: Role;
  reviewPermissions?: string[];
  registration?: "pending" | "approved" | "rejected";
  registrationReason?: string;
  reviewedAt?: Date;
  status: UserStatus;
  referredBy: Types.ObjectId | null;
  agentProfile?: {
    agentCode?: string;
    commissionPercent?: number;
  };
  driverProfile?: {
    licenseNumber?: string;
    licenseExpiry?: Date;
    vehicleType?: VehicleType;
    vehicleNumber?: string;
    isVerified?: boolean;
    publicReviewCode?: string;
    photoUrl?: string;
    photoFileId?: string;
    photoMime?: string;
    photoSize?: number;
    state?: string;
    birthDate?: Date;
    experienceYears?: number;
    city?: string;
    about?: string;
  };
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export type UserModel = Model<IUser, object, IUserMethods>;

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new mongoose.Schema<IUser, UserModel, IUserMethods>(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address."],
    },

    // Optional, but unique when present (sparse index ignores missing values)
    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
    },

    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: 8,
      select: false,
    },

    reviewPermissions: { type: [String], default: undefined },
    role: {
      type: String,
      enum: ROLE_VALUES,
      required: true,
      index: true,
    },

    registration: { type: String, enum: ["pending", "approved", "rejected"] },
    registrationReason: { type: String, select: false, maxlength: 500 },
    reviewedAt: Date,
    priorStatus: { type: String, enum: USER_STATUS_VALUES, select: false },
    blockReason: { type: String, select: false },
    sessionVersion: { type: Number, select: false },
    checkoutGrantHash: { type: String, select: false },
    checkoutGrantExpiresAt: { type: Date, select: false },
    checkoutGrantVersion: { type: Number, select: false },
    blockedAt: { type: Date, select: false },
    sessionsInvalidBefore: { type: Date, select: false },
    status: {
      type: String,
      enum: USER_STATUS_VALUES,
      default: USER_STATUS.ACTIVE,
    },

    // Who onboarded this user (an agent for drivers / off-role agents, or an admin)
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Only used by on_role_agent and off_role_agent
    agentProfile: {
      agentCode: {
        type: String,
        trim: true,
        uppercase: true,
        unique: true,
        sparse: true,
        default: undefined,
      },
      commissionPercent: {
        type: Number,
        min: 0,
        max: 100,
        default: undefined,
      },
    },

    // Only used by driver
    driverProfile: {
      licenseNumber: {
        type: String,
        trim: true,
        uppercase: true,
        // Not required: a driver account is created when the payment is made, and the licence
        // number is added in the last step of "Buy Plan" right after the payment.
        default: undefined,
      },
      licenseExpiry: {
        type: Date,
        default: undefined,
      },
      vehicleType: {
        type: String,
        enum: VEHICLE_TYPE_VALUES,
        // Not collected on the "Buy Plan" form; the driver can add it later
        default: undefined,
      },
      vehicleNumber: {
        type: String,
        trim: true,
        uppercase: true,
        default: undefined,
      },
      publicReviewCode: { type: String, select: false },
      photoUrl: String,
      photoFileId: { type: String, select: false },
      photoMime: String,
      photoSize: Number,
      state: { type: String, trim: true, maxlength: 100 },
      birthDate: Date,
      experienceYears: { type: Number, min: 0 },
      city: { type: String, trim: true, maxlength: 100 },
      about: { type: String, trim: true, maxlength: 1000 },
      isVerified: {
        type: Boolean,
        default: false,
      },
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Common admin queries: "all active drivers", "newest agents", etc.
userSchema.index({ role: 1, status: 1, createdAt: -1 });

// Hash the password whenever it is set or changed.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.method(
  "comparePassword",
  function (candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  },
);

// Never leak sensitive / internal fields when a user is serialised.
userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const {
      password: _password,
      __v: _version,
      checkoutGrantHash: _hash,
      checkoutGrantExpiresAt: _expiry,
      checkoutGrantVersion: _grantVersion,
      ...safeUser
    } = ret;
    return safeUser;
  },
});

const User = mongoose.model<IUser, UserModel>("User", userSchema);

export default User;
