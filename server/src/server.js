
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`DevFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start DevFlow server:", error.message);
    process.exit(1);
  }
};

startServer();
