import { registerDevice, pushStatus } from "../notifications/driverPush.js";
import express from "express";
import { Types } from "mongoose";
import { Notification } from "../operations/models.js";

export const driverNotifications = express.Router();
const valid = (id: unknown): id is string =>
  typeof id === "string" && /^[a-f0-9]{24}$/.test(id);
const unread = (user: Types.ObjectId) =>
  Notification.countDocuments({ user, readAt: null });

driverNotifications.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

driverNotifications.get("/device", pushStatus);
driverNotifications.post("/device", registerDevice);
driverNotifications.get("/unread-count", async (req, res) => {
  res.json({ unreadCount: await unread(req.user!._id) });
});

driverNotifications.get("/", async (req, res) => {
  const user = req.user!._id;
  const { cursor, limit = "20" } = req.query;
  if (
    typeof limit !== "string" ||
    !/^([1-9]|[1-4][0-9]|50)$/.test(limit) ||
    (cursor !== undefined && !valid(cursor))
  ) {
    res.status(400).json({ message: "Invalid notification page." });
    return;
  }
  const anchor = cursor
    ? await Notification.findOne({ user, _id: cursor })
        .select("createdAt")
        .lean()
    : null;
  if (cursor && !anchor) {
    res.status(400).json({ message: "Refresh notifications to continue." });
    return;
  }
  // Payment notification IDs are hashes. Order by time and break ties by ID.
  const page = anchor
    ? {
        $or: [
          { createdAt: { $lt: anchor.createdAt } },
          { createdAt: anchor.createdAt, _id: { $lt: anchor._id } },
        ],
      }
    : {};
  const [items, unreadCount] = await Promise.all([
    Notification.find({ user, ...page })
      .select("event body request complaint createdAt readAt")
      .sort({ createdAt: -1, _id: -1 })
      .limit(Number(limit) + 1)
      .lean(),
    unread(user),
  ]);
  const rows = items.slice(0, Number(limit)).map((n) => ({
    id: String(n._id),
    event: n.event,
    body: n.body,
    createdAt: n.createdAt,
    readAt: n.readAt ?? null,
    requestId: n.request,
    complaintId: n.complaint,
  }));
  res.json({
    rows,
    unreadCount,
    nextCursor: items.length > rows.length ? (rows.at(-1)?.id ?? null) : null,
  });
});

driverNotifications.post("/read-all", async (req, res) => {
  const user = req.user!._id;
  const { modifiedCount } = await Notification.updateMany(
    { user, readAt: null },
    { $set: { readAt: new Date() } },
  );
  res.json({ updated: modifiedCount, unreadCount: await unread(user) });
});

driverNotifications.post("/:id/read", async (req, res) => {
  const { id } = req.params;
  const user = req.user!._id;
  if (!valid(id)) {
    res.status(400).json({ message: "Invalid notification ID." });
    return;
  }
  const filter = { user, _id: id };
  await Notification.updateOne(
    { ...filter, readAt: null },
    { $set: { readAt: new Date() } },
  );
  const row = await Notification.findOne(filter).select("readAt").lean();
  if (!row) {
    res.status(404).json({ message: "Notification unavailable." });
    return;
  }
  res.json({ id, readAt: row.readAt, unreadCount: await unread(user) });
});
