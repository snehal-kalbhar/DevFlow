
import express from "express";

import {
  createComment,
  getIssueComments,
  getIssueActivity,
} from "../controllers/comment.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/:issueId/comments", createComment);
router.get("/:issueId/comments", getIssueComments);
router.get("/:issueId/activity", getIssueActivity);

export default router;
