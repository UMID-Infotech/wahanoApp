// wahano-insurance/server/seed/seedUsers.ts
//
// Standalone script that seeds one demo user for each role.
// It is NOT run by server.ts — run it manually from the project root:
//
//   npm run seed
//
// Existing users (matched by email) are skipped, so it is safe to re-run.
// DEV ONLY: change/remove these credentials before going to production.
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import { ROLES, USER_STATUS, VEHICLE_TYPES } from "../constants/roles.js";
import User from "../models/User.js";
const DEFAULT_PASSWORD = "Vahano@123";
const seedData = [
    {
        name: "Vahano Admin",
        email: "admin@vahano.com",
        role: ROLES.ADMIN,
    },
    {
        name: "Rohit Sharma",
        email: "onrole.agent@vahano.com",
        phone: "9000000001",
        role: ROLES.ON_ROLE_AGENT,
        agentProfile: { agentCode: "ON-0001", commissionPercent: 5 },
    },
    {
        name: "Amit Verma",
        email: "offrole.agent@vahano.com",
        phone: "9000000002",
        role: ROLES.OFF_ROLE_AGENT,
        agentProfile: { agentCode: "OFF-0001", commissionPercent: 10 },
    },
    {
        name: "Suresh Kumar",
        email: "driver@vahano.com",
        phone: "9000000003",
        role: ROLES.DRIVER,
        driverProfile: {
            licenseNumber: "UP1120240001234",
            vehicleType: VEHICLE_TYPES.SEDAN,
            vehicleNumber: "UP11AB1234",
            isVerified: true,
        },
    },
];
const seedUsers = async () => {
    try {
        await connectDB();
        for (const item of seedData) {
            const exists = await User.exists({ email: item.email });
            if (exists) {
                console.log(`Skipped (already exists): ${item.email}`);
                continue;
            }
            // Password is hashed by the pre-save hook in the User model
            await User.create({
                ...item,
                password: DEFAULT_PASSWORD,
                status: USER_STATUS.ACTIVE,
            });
            console.log(`Created ${item.role}: ${item.email}`);
        }
        console.log(`\nDefault password for new users: ${DEFAULT_PASSWORD}`);
        await mongoose.disconnect();
        process.exit(0);
    }
    catch (error) {
        console.error("Error seeding users:", error instanceof Error ? error.message : error);
        await mongoose.disconnect();
        process.exit(1);
    }
};
void seedUsers();
//# sourceMappingURL=seedUsers.js.map