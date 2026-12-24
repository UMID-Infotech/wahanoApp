// server/config/db.ts
import mongoose from "mongoose";
import { env } from "./env.js";
const connectDB = async () => {
    if (mongoose.connection.readyState === 1)
        return;
    try {
        await mongoose.connect(env.MONGODB_URI, {
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 15000,
        });
        console.log("MongoDB connected");
    }
    catch (err) {
        console.error("MongoDB connection failed. Check Atlas network access and database configuration.");
        console.error("Reason:", err instanceof Error ? err.message : err);
        process.exit(1);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map