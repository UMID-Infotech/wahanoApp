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
    catch {
        console.error("MongoDB connection failed. Check Atlas network access and database configuration.");
        process.exit(1);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map