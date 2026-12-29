import express from "express";
import { display } from "../admin/complaints.js";
import { Complaint } from "../operations/models.js";
import Service from "../services/Service.js";

export const driverComplaints = express.Router();
const validId = (id: unknown): id is string =>
  typeof id === "string" && /^[a-f0-9]{24}$/.test(id);

driverComplaints.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

// Support covers the entire catalogue, independently of purchase eligibility.
driverComplaints.get("/", async (req, res) => {
  const { _id: driver, name, phone } = req.user!;
  const [services, rows] = await Promise.all([
    Service.find()
      .select("name comingSoon isActive")
      .sort({ displayOrder: 1, name: 1 })
      .lean(),
    Complaint.find({ driver })
      .select(
        "service status description createdAt updatedAt resolution history.status history.at",
      )
      .sort({ createdAt: -1, _id: -1 })
      .lean(),
  ]);
  const options = services.map((s) => ({
    id: String(s._id),
    name: s.name,
    state: s.comingSoon ? "Coming Soon" : s.isActive ? "Active" : "Inactive",
  }));
  const names = new Map(options.map((s) => [s.id, s.name]));
  res.json({
    name,
    phone,
    services: options,
    rows: rows.map((c) => {
      const status = display(c.status);
      return {
        id: "CMP-" + c._id,
        service: names.get(String(c.service)) ?? "Former service",
        status,
        comment: c.description,
        created: c.createdAt,
        updated: c.updatedAt,
        resolution:
          status === "Resolved" || status === "Closed"
            ? c.resolution
            : undefined,
        history: (c.history ?? []).map((h) => ({
          status: display(h.status),
          at: h.at,
        })),
      };
    }),
  });
});

driverComplaints.post("/", async (req, res) => {
  const { service, comment } = req.body ?? {};
  if (
    !validId(service) ||
    typeof comment !== "string" ||
    !comment.trim() ||
    comment.length > 2000
  ) {
    res
      .status(400)
      .json({
        message:
          "Choose a service and enter a comment of up to 2,000 characters.",
      });
    return;
  }
  if (!(await Service.exists({ _id: service }))) {
    res
      .status(400)
      .json({ message: "Service unavailable. Refresh and choose a service." });
    return;
  }
  const driver = req.user!._id;
  const row = await Complaint.create({
    driver,
    service,
    description: comment.trim(),
    status: "Open",
    history: [{ by: driver, status: "Open", at: new Date() }],
  });
  res.status(201).json({ id: "CMP-" + row._id });
});
