
import express from "express";
import {
  createIssue,
  getProjectIssues,
} from "../controllers/issue.controller.js";

import {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  archiveProject,
} from "../controllers/project.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/", createProject);
router.get("/", getMyProjects);
router.get("/:projectId", getProjectById);
router.patch("/:projectId", updateProject);
router.patch("/:projectId/archive", archiveProject);
router.post("/:projectId/issues", createIssue);
router.get("/:projectId/issues", getProjectIssues);

export default router;
