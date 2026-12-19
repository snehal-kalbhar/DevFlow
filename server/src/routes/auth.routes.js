
import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  registerUser,
  loginUser,
} from "../controllers/auth.controller.js";

const router = express.Router();

// Register a new user
router.post("/register", registerUser);

// Login an existing user
router.post("/login", loginUser);

export default router;

// Get authenticated user's profile
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully",
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    },
  });
});