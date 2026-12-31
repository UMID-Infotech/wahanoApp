import type { RequestHandler } from "express";
import User from "../users/User.js";
import Service from "../services/Service.js";
import { report } from "./payments.js";
import { metrics } from "./business.js";

// Project only the fields granted to the selected staff section.
export const staffSummary: RequestHandler = async (req, res) => {
  const section = req.params.section;
  res.set("Cache-Control", "no-store");
  if (
    section === "agents" ||
    section === "franchises" ||
    section === "drivers"
  ) {
    const role =
      section === "agents"
        ? "on_role_agent"
        : section === "drivers"
          ? "driver"
          : "off_role_agent";
    const users = await User.find({
      role,
      registration: { $nin: ["pending", "rejected"] },
    })
      .select("name email phone status")
      .sort({ name: 1 })
      .lean();
    res.json({
      rows: users.map((u) => ({
        Name: u.name,
        Email: u.email,
        Mobile: u.phone ?? "—",
        Status: u.status,
      })),
    });
    return;
  }
  if (section !== "salesSummary" && section !== "commissions") {
    res.sendStatus(404);
    return;
  }
  const [rows, services] = await Promise.all([
    report(),
    Service.find().select("name code").lean(),
  ]);
  const amount = (paise: number) =>
    (paise / 100).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  res.json({
    rows: [...new Set(rows.map((r) => r.service))].map((code) => {
      const m = metrics(
        rows.filter((r) => r.service === code),
        false,
      );
      return {
        Service:
          services.find((s) => s.code === code)?.name ?? code ?? "Unassigned",
        ...(section === "salesSummary"
          ? { Orders: m.orders, "Net revenue": amount(m.revenue) }
          : {
              Commission:
                m.commission == null ? "Pending" : amount(m.commission),
              "Known commission": amount(m.knownCommission),
              Unresolved: m.unresolved,
              Paid: amount(m.paid),
              Outstanding: m.pending == null ? "Pending" : amount(m.pending),
            }),
      };
    }),
  });
};
