
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protect = async (req, res, next) => {
  try {
    // 1. Read Authorization header
    const authHeader = req.headers.authorization;

    // 2. Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    // 3. Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing",
      });
    }

    // 4. Verify token signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // 5. Find authenticated user
    const user = await User.findById(decoded.sub);

    if (!user || user.accountStatus !== "active") {
      return res.status(401).json({
        success: false,
        message: "User account is not available",
      });
    }

    // 6. Attach user to request
    req.user = user;

    // 7. Continue to the next middleware/controller
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
    }

    next(error);
  }
};
