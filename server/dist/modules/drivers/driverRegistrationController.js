import { partnerSales } from "../agents/agentCommission.js";
import Coupon from "../coupons/Coupon.js";
import DriverDocument from "./DriverDocument.js";
import SafarSurakshaApplication from "../safar-suraksha/SafarSurakshaApplication.js";
import User from "../users/User.js";
// GET /api/admin/driver-registrations   (newest first)
export const getDriverRegistrations = async (_req, res) => {
    try {
        const applications = await SafarSurakshaApplication.find().sort({
            createdAt: -1,
        });
        // Which registrations already have a document (the files themselves live in ImageKit)
        const documents = await DriverDocument.find({
            application: { $in: applications.map((application) => application._id) },
        });
        const documentByApplication = new Map(documents.map((document) => [document.application.toString(), document]));
        // Use the referral saved on each sale, even if the coupon has since changed.
        const ids = [
            ...new Set(applications.flatMap((a) => a.coupon?.agent ? [String(a.coupon.agent)] : [])),
        ];
        const partners = ids.length
            ? await User.find({ _id: { $in: ids } })
                .select("role")
                .lean()
            : [];
        const roles = new Map(partners.map((p) => [String(p._id), p.role]));
        const registrations = applications.map((application) => {
            const document = documentByApplication.get(application._id.toString());
            const partner = application.coupon?.agent;
            const role = application.commissionRole ?? (partner && roles.get(String(partner)));
            return {
                salesSource: !partner
                    ? "direct"
                    : role === "on_role_agent"
                        ? "agent"
                        : role === "off_role_agent"
                            ? "franchise"
                            : "unassigned",
                _id: application._id,
                applicationNumber: application.applicationNumber,
                name: application.driver.name,
                email: application.driver.email,
                phone: application.driver.phone,
                licenseNumber: application.driver.licenseNumber,
                planName: application.plan.name,
                couponCode: application.coupon?.code ?? null,
                subtotalAmount: application.subtotalAmount || application.plan.priceAmount,
                discountAmount: application.coupon?.discountAmount ?? 0,
                totalAmount: application.totalAmount,
                status: application.status,
                createdAt: application.createdAt,
                document: document
                    ? {
                        fileName: document.fileName,
                        mimeType: document.mimeType,
                        size: document.size,
                        uploadedAt: document.updatedAt,
                    }
                    : null,
            };
        });
        res.status(200).json({
            success: true,
            registrations,
            stats: {
                total: registrations.length,
                withCoupon: registrations.filter((item) => item.couponCode).length,
            },
        });
    }
    catch (error) {
        console.error("Get driver registrations error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};
// GET /api/admin/coupon-usage
// One row per coupon (including coupons nobody has used yet). Cancelled orders are not counted.
export const getCouponUsage = async (_req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        const agentIds = coupons.map((coupon) => coupon.agent).filter(Boolean);
        const agents = agentIds.length > 0 ? await User.find({ _id: { $in: agentIds } }) : [];
        const agentById = new Map(agents.map((agent) => [agent._id.toString(), agent]));
        const applications = await SafarSurakshaApplication.find({
            "coupon.couponId": { $in: coupons.map((coupon) => coupon._id) },
            status: { $ne: "cancelled" },
        }).sort({ createdAt: -1 });
        const byCoupon = new Map();
        for (const application of applications) {
            const key = (application.coupon?.couponId).toString();
            byCoupon.set(key, [...(byCoupon.get(key) ?? []), application]);
        }
        const amounts = new Map((await partnerSales(agents)).map((s) => [
            String(s._id),
            s.commission.amount,
        ]));
        const rows = coupons.map((coupon) => {
            const agent = coupon.agent
                ? agentById.get(coupon.agent.toString())
                : undefined;
            const used = byCoupon.get(coupon._id.toString()) ?? [];
            return {
                _id: coupon._id,
                code: coupon.code,
                status: coupon.status,
                couponAmount: coupon.commissionAmount,
                agent: agent
                    ? { _id: agent._id.toString(), name: agent.name, role: agent.role }
                    : null,
                registrations: used.length,
                totalDiscount: used.reduce((sum, item) => sum + (item.coupon?.discountAmount ?? 0), 0),
                totalCommission: used.reduce((sum, item) => Math.round((sum + (amounts.get(String(item._id)) ?? 0)) * 100) /
                    100, 0),
                drivers: used.map((item) => ({
                    applicationNumber: item.applicationNumber,
                    name: item.driver.name,
                    phone: item.driver.phone,
                    planName: item.plan.name,
                    totalAmount: item.totalAmount,
                    createdAt: item.createdAt,
                })),
            };
        });
        res.status(200).json({
            success: true,
            coupons: rows,
            stats: {
                totalCoupons: rows.length,
                couponsUsed: rows.filter((row) => row.registrations > 0).length,
                totalRegistrations: rows.reduce((sum, row) => sum + row.registrations, 0),
            },
        });
    }
    catch (error) {
        console.error("Get coupon usage error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};
//# sourceMappingURL=driverRegistrationController.js.map