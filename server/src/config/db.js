
import mongoose from "mongoose";
import dns from "node:dns";

const connectDB = async () => {
  try {
    // Workaround for the default DNS resolver issue.
    dns.setServers(["8.8.8.8", "1.1.1.1"]);

    const connection = await mongoose.connect(
      process.env.MONGODB_URI
    );

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;

