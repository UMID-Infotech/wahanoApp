// wahano-insurance/server/utils/agentCommission.ts
//
// How much an agent earns for each insurance plan a driver bought with the agent's referral code.
//
//   On-role agent   Rs 100 for every sale, always.
//   Off-role agent  Rs 200 for each sale of a month, up to the 100th sale.
//                   From the 101st sale of that same month, Rs 300 for each sale.
//                   Every month starts fresh from 0 (counted in Indian time, IST).
//
// Example (off-role): 100 sales in a month = Rs 20,000.  105 sales = Rs 20,000 + 5 x 300 = Rs 21,500.
import { ROLES } from "../constants/roles.js";
export const ON_ROLE_COMMISSION = 100;
export const OFF_ROLE_COMMISSION = 200;
export const OFF_ROLE_BONUS_COMMISSION = 300; // from the 101st sale of a month
export const OFF_ROLE_MONTHLY_TARGET = 100;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
// "2026-10" — the calendar month (IST) a sale belongs to
export const getMonthKey = (date) => {
    const ist = new Date(date.getTime() + IST_OFFSET_MS);
    return `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, "0")}`;
};
// Works out the commission of every sale. Sales are numbered oldest first inside their month,
// so the 101st sale of a month is the one that earns the higher amount.
export const calculateCommissions = (role, sales) => {
    const ordered = [...sales].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id));
    const soldInMonth = new Map();
    const result = new Map();
    for (const sale of ordered) {
        const month = getMonthKey(sale.createdAt);
        const saleNumberInMonth = (soldInMonth.get(month) ?? 0) + 1;
        soldInMonth.set(month, saleNumberInMonth);
        let amount = ON_ROLE_COMMISSION;
        if (role === ROLES.OFF_ROLE_AGENT) {
            amount =
                saleNumberInMonth > OFF_ROLE_MONTHLY_TARGET
                    ? OFF_ROLE_BONUS_COMMISSION
                    : OFF_ROLE_COMMISSION;
        }
        result.set(sale.id, { amount, month, saleNumberInMonth });
    }
    return result;
};
//# sourceMappingURL=agentCommission.js.map