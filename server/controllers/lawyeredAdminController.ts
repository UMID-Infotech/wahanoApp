// wahano-insurance/server/controllers/lawyeredAdminController.ts
//
// Admin-only endpoints to see (and fix) why a driver is not on Lawyered. They exist because the
// server host gives no shell/database access, so the reason a sync did not work must be readable
// from the website's own API.
//
//   GET  /api/admin/lawyered               -> settings the server sees, counts per sync status and
//                                             the 25 newest applications with their Lawyered result
//   GET  /api/admin/lawyered?check=login   -> same, plus a real login test against Lawyered
//   POST /api/admin/lawyered/retry         -> sends every failed / skipped / pending driver now
//
// Open the GET address in the browser while logged in as admin (the login cookie is used).
import type { RequestHandler } from "express";

import InsuranceApplication from "../models/InsuranceApplication.js";
import {
  checkLawyeredLogin,
  getLawyeredConfigStatus,
  isLawyeredConfigured,
  retryLawyeredSyncs,
} from "../services/lawyeredService.js";

const RECENT_LIMIT = 25;

// GET /api/admin/lawyered
export const getLawyeredStatus: RequestHandler = async (req, res) => {
  try {
    const config = getLawyeredConfigStatus();

    const [counts, recent] = await Promise.all([
      InsuranceApplication.aggregate<{ _id: string | null; count: number }>([
        { $match: { status: "confirmed" } },
        { $group: { _id: "$lawyered.status", count: { $sum: 1 } } },
      ]),
      InsuranceApplication.find()
        .sort({ createdAt: -1 })
        .limit(RECENT_LIMIT)
        .select(
          "applicationNumber status plan.slug driver.name driver.email driver.phone totalAmount payment.provider createdAt lawyered",
        )
        .lean(),
    ]);

    const login =
      req.query["check"] === "login" ? await checkLawyeredLogin() : undefined;

    const countsByStatus: Record<string, number> = {};

    for (const row of counts) {
      countsByStatus[
        row._id ?? "no sync info (made before the Lawyered feature)"
      ] = row.count;
    }

    res.status(200).json({
      success: true,
      config,
      login,
      confirmedApplicationsByLawyeredStatus: countsByStatus,
      newestApplications: recent.map((application) => ({
        applicationNumber: application.applicationNumber,
        createdAt: application.createdAt,
        applicationStatus: application.status,
        planSlug: application.plan?.slug ?? null,
        driver: {
          name: application.driver?.name ?? null,
          email: application.driver?.email ?? null,
          phone: application.driver?.phone ?? null,
        },
        paidVia:
          application.payment?.provider ??
          (application.totalAmount === 0 ? "free order" : null),
        lawyered: {
          status: application.lawyered?.status ?? "no sync info",
          userId: application.lawyered?.userId || null,
          planId: application.lawyered?.planId ?? null,
          attempts: application.lawyered?.attempts ?? 0,
          lastAttemptAt: application.lawyered?.lastAttemptAt ?? null,
          syncedAt: application.lawyered?.syncedAt ?? null,
          error: application.lawyered?.error || null,
        },
      })),
    });
  } catch (error) {
    console.error("Get Lawyered status error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not read the Lawyered status." });
  }
};

// POST /api/admin/lawyered/retry
export const retryLawyered: RequestHandler = async (_req, res) => {
  try {
    if (!isLawyeredConfigured()) {
      const { missing } = getLawyeredConfigStatus();

      res.status(400).json({
        success: false,
        message: `Lawyered is not configured on this server. Missing: ${missing.join(", ")}. Set them in the hosting environment variables and restart the app.`,
      });
      return;
    }

    const result = await retryLawyeredSyncs({ automatic: false });

    res.status(200).json({
      success: true,
      message:
        result.found === 0
          ? "Nothing to send: no failed, skipped or pending drivers."
          : `${result.found} driver(s) tried: ${result.synced} synced, ${result.failed} failed, ${result.skipped} skipped.`,
      ...result,
    });
  } catch (error) {
    console.error("Retry Lawyered error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not retry the Lawyered sync." });
  }
};
