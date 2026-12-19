
import express from "express";

import {
  getIssueById,
  updateIssue,
} from "../controllers/issue.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/:issueId", getIssueById);
router.patch("/:issueId", updateIssue);

export default router;
