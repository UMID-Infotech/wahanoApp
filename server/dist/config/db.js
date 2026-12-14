import mongoose from "mongoose";
import { env } from "./env.js";
const connectDB = async () => {
    if (mongoose.connection.readyState === 1)
        return;
    try {
        const connection = await mongoose.connect(env.MONGODB_URI);
        console.log(`MongoDB connected: ${connection.connection.host}`);
        console.log(`Database: ${connection.connection.name}`);
    }
    catch (error) {
        console.error("MongoDB connection failed:", error instanceof Error ? error.message : error);
        process.exit(1);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map