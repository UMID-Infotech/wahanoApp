import { createHash } from "node:crypto";
import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { model, Schema } from "mongoose";
import { env } from "../../config/env.js";
import { AUTH_COOKIE_NAME } from "../../middleware/authMiddleware.js";
import { USER_STATUS } from "../../constants/roles.js";
import User from "../users/User.js";
import { Notification } from "../operations/models.js";

const schema = new Schema({
  user: { type: Schema.Types.ObjectId, required: true, index: true },
  token: { type: String, required: true, unique: true, select: false },
  session: { type: String, required: true, index: true, select: false },
  version: { type: Number, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  through: { type: Date, required: true },
});
export const PushDevice = model("DriverPushDevice", schema);
const enabled = () => !env.demo && process.env.WAHANO_DRIVER_PUSH === "true";
function scope(req: Request) {
  const session = createHash("sha256")
    .update(req.cookies[AUTH_COOKIE_NAME])
    .digest("hex");
  return { user: req.user!._id, session };
}
export const pushStatus: RequestHandler = async (req, res) => {
  res.json({
    enabled: enabled(),
    registered: !!(await PushDevice.exists({
      ...scope(req),
      expiresAt: { $gt: new Date() },
    })),
  });
};
export async function removeDevice(req: Request) {
  await PushDevice.deleteMany(scope(req));
}
export const registerDevice: RequestHandler = async (req, res) => {
  const { token } = req.body ?? {};
  if (token === null) {
    await removeDevice(req);
    res.json({ registered: false });
    return;
  }
  if (!enabled()) {
    res.status(503).json({ message: "Device alerts are not enabled." });
    return;
  }
  if (
    typeof token !== "string" ||
    !/^Expo(nent)?PushToken\[[a-zA-Z0-9_-]{8,200}\]$/.test(token)
  ) {
    res.status(400).json({ message: "Invalid device token." });
    return;
  }
  // The auth middleware has already verified this signed session.
  const claims = jwt.decode(req.cookies[AUTH_COOKIE_NAME]);
  if (!claims || typeof claims === "string" || !claims.exp) {
    res.sendStatus(401);
    return;
  }
  const owner = scope(req);
  await PushDevice.updateOne(
    { token },
    {
      $set: {
        ...owner,
        version: req.user!.sessionVersion ?? 0,
        through: new Date(),
        expiresAt: new Date(claims.exp * 1000),
      },
    },
    { upsert: true },
  );
  await PushDevice.deleteMany({ ...owner, token: { $ne: token } });
  res.json({ registered: true });
};

type Ticket = { status: string; details?: { error?: string } };
async function send(token: string): Promise<Ticket> {
  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      ...(process.env.EXPO_ACCESS_TOKEN
        ? { Authorization: "Bearer " + process.env.EXPO_ACCESS_TOKEN }
        : {}),
    },
    body: JSON.stringify([
      {
        to: token,
        title: "WAHANO",
        body: "You have new notifications. Open the app to view them.",
        channelId: "wahano",
        sound: "default",
        data: { screen: "notifications" },
      },
    ]),
  });
  if (!response.ok) throw new Error("Push unavailable");
  const result = (await response.json()) as { data: Ticket[] };
  return result.data[0]!;
}
export async function deliverPush(now: Date, transport = send) {
  if (!enabled() && transport === send) return;
  // One private, generic alert per device for a batch of new unread items.
  for await (const d of PushDevice.find({
    expiresAt: { $gt: now },
    through: { $lt: now },
  })
    .select("+token")
    .cursor()) {
    const filter = { _id: d._id, user: d.user, through: d.through };
    const pending = await Notification.exists({
      user: d.user,
      readAt: null,
      createdAt: { $gt: d.through, $lte: now },
    });
    if (pending) {
      const user = await User.findById(d.user).select(
        "role status +sessionVersion +blockedAt",
      );
      if (
        !user ||
        user.role !== "driver" ||
        user.status !== USER_STATUS.ACTIVE ||
        user.blockedAt ||
        (user.sessionVersion ?? 0) !== d.version
      ) {
        await PushDevice.deleteOne(filter);
        continue;
      }
      if (!(await PushDevice.exists(filter))) continue;
      try {
        const ticket = await transport(d.token);
        if (ticket.status !== "ok") {
          if (ticket.details?.error === "DeviceNotRegistered")
            await PushDevice.deleteOne(filter);
          continue;
        }
      } catch {
        console.error("[notifications] Push transport unavailable");
        continue;
      }
    }
    await PushDevice.updateOne(filter, { $set: { through: now } });
  }
}
