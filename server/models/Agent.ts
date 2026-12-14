// wahano-insurance/server/models/Agent.ts
//
// Extra data for agents that does NOT live on the User model.
//
// An agent is a normal User (role: on_role_agent / off_role_agent). Name, email,
// phone, password, role and status (active / inactive) are stored in the User
// document. This collection only keeps what the "Become an agent" form collects
// beyond that (currently: the message), linked 1-to-1 with the user.
//
// Flow on /insurance/become-agent:
//   1. A User is created with status "inactive".
//   2. An Agent document is created pointing to that user.
//   3. An admin switches the user's status to "active" from the admin panel.

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export interface IAgent {
  user: Types.ObjectId; // ref -> User (one Agent document per user)
  message: string;
  state: string; // chosen from the state dropdown ("" for agents who signed up on the public form)
  city: string; // chosen from the city dropdown
  createdAt: Date;
  updatedAt: Date;
}

export type AgentModel = Model<IAgent>;

export type AgentDocument = HydratedDocument<IAgent>;

export const AGENT_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72, // bcrypt only uses the first 72 bytes
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 1000,
  LOCATION_MAX: 100,
});

// 10-digit Indian mobile number (starts with 6-9)
export const PHONE_PATTERN = /^[6-9]\d{9}$/;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const agentSchema = new mongoose.Schema<IAgent, AgentModel>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
      unique: true,
    },

    message: {
      type: String,
      required: [true, "Message is required."],
      trim: true,
      minlength: AGENT_LIMITS.MESSAGE_MIN,
      maxlength: AGENT_LIMITS.MESSAGE_MAX,
    },

    state: {
      type: String,
      trim: true,
      default: "",
      maxlength: AGENT_LIMITS.LOCATION_MAX,
      index: true,
    },

    city: {
      type: String,
      trim: true,
      default: "",
      maxlength: AGENT_LIMITS.LOCATION_MAX,
    },
  },
  {
    timestamps: true,
    collection: "agents",
  },
);

agentSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, ...safeAgent } = ret;
    return safeAgent;
  },
});

const Agent = mongoose.model<IAgent, AgentModel>("Agent", agentSchema);

export default Agent;
