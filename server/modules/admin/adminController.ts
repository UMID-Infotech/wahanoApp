import type { RequestHandler } from "express";

import { ROLES, USER_STATUS, type Role } from "../../constants/roles.js";
import SafarSurakshaApplication from "../safar-suraksha/SafarSurakshaApplication.js";
import User from "../users/User.js";
import { getPlanExpiry } from "../safar-suraksha/planExpiry.js";

interface RoleCount {
  _id: Role;
  count: number;
}

interface PurchasedPlan {
  createdAt: Date;
  plan: { pricePeriod: string; validityDays?: number };
  totalAmount: number;
}

// SafarSuraksha numbers for the dashboard. Only confirmed (paid / free) orders count as purchased;
// pending and cancelled ones are ignored.
//   activeSafarSuraksha  -> purchased plans that have not expired
//   upcomingRenewals -> of those, the ones with 30 days or fewer left
//   totalRevenue     -> total amount of every purchased plan (rupees)
const getSafarSurakshaStats = async () => {
  const purchases = await SafarSurakshaApplication.find({ status: "confirmed" })
    .select("createdAt plan.pricePeriod plan.validityDays totalAmount")
    .lean<PurchasedPlan[]>();

  const now = new Date();

  let activeSafarSuraksha = 0;
  let upcomingRenewals = 0;
  let totalRevenue = 0;

  for (const purchase of purchases) {
    const { isActive, isExpiringSoon } = getPlanExpiry(
      purchase.createdAt,
      purchase.plan.pricePeriod,
      now,
      purchase.plan.validityDays,
    );

    if (isActive) activeSafarSuraksha += 1;
    if (isExpiringSoon) upcomingRenewals += 1;

    totalRevenue += purchase.totalAmount;
  }

  return {
    activeSafarSuraksha,
    upcomingRenewals,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
  };
};

// GET /api/admin/dashboard
export const getDashboardStats: RequestHandler = async (_req, res) => {
  try {
    const [
      roleCounts,
      activeUsers,
      recentUsers,
      driverRegistrations,
      couponRegistrations,
      safarSurakshaStats,
    ] = await Promise.all([
      User.aggregate<RoleCount>([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
      User.countDocuments({ status: USER_STATUS.ACTIVE }),
      User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email role status createdAt"),
      SafarSurakshaApplication.countDocuments(),
      SafarSurakshaApplication.countDocuments({ coupon: { $ne: null } }),
      getSafarSurakshaStats(),
    ]);

    const byRole = new Map<Role, number>(
      roleCounts.map((item) => [item._id, item.count]),
    );

    res.status(200).json({
      success: true,
      stats: {
        totalUsers: roleCounts.reduce((sum, item) => sum + item.count, 0),
        activeUsers,
        admins: byRole.get(ROLES.ADMIN) ?? 0,
        onRoleAgents: byRole.get(ROLES.ON_ROLE_AGENT) ?? 0,
        offRoleAgents: byRole.get(ROLES.OFF_ROLE_AGENT) ?? 0,
        drivers: byRole.get(ROLES.DRIVER) ?? 0,
        driverRegistrations,
        couponRegistrations,
        activeSafarSuraksha: safarSurakshaStats.activeSafarSuraksha,
        // Cached dashboard bundles still read this field.
        activeInsurance: safarSurakshaStats.activeSafarSuraksha,
        upcomingRenewals: safarSurakshaStats.upcomingRenewals,
        totalRevenue: safarSurakshaStats.totalRevenue,
      },
      recentUsers,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
