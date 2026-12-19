
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../src/config/db.js";
import User from "../src/models/user.model.js";

const testDatabase = async () => {
  try {
    await connectDB();

    // Create a temporary user
    const testUser = await User.create({
      name: "DevFlow Test User",
      email: `test_${Date.now()}@devflow.local`,
      passwordHash: "temporary-test-hash",
    });

    console.log("\n1. User created successfully:");
    console.log(testUser._id);

    // Retrieve the user
    const savedUser = await User.findById(testUser._id);

    console.log("\n2. User retrieved successfully:");
    console.log(savedUser.name, savedUser.email);

    // Delete the temporary user
    await User.findByIdAndDelete(testUser._id);

    console.log("\n3. Temporary user deleted successfully.");
  } catch (error) {
    console.error("Database test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("\n4. MongoDB connection closed.");
  }
};

testDatabase();
