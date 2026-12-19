
import mongoose from "mongoose";

import Issue from "../models/issue.model.js";
import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";
import ActivityLog from "../models/activityLog.model.js";

// ==========================================
// CREATE ISSUE
// ==========================================
export const createIssue = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, assigneeId, dueDate } = req.body;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    if (typeof title !== "string" || title.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Issue title must contain at least 3 characters",
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" || description.length > 5000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string of maximum 5000 characters",
      });
    }

    const validPriorities = ["low", "medium", "high", "critical"];
    const issuePriority = priority || "medium";

    if (!validPriorities.includes(issuePriority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue priority",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId,
      userId: req.user._id,
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
      });
    }

    const project = await Project.findById(projectId);

    if (!project || project.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Project not found or archived",
      });
    }

    let assignee = null;

    if (assigneeId) {
      if (!mongoose.isValidObjectId(assigneeId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }

      assignee = await ProjectMember.findOne({
        projectId,
        userId: assigneeId,
      });

      if (!assignee) {
        return res.status(400).json({
          success: false,
          message: "Assignee must be a member of this project",
        });
      }
    }

    if (
      dueDate !== undefined &&
      (Number.isNaN(Date.parse(dueDate)) || !dueDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid due date",
      });
    }

    // Generate issue key, e.g. DEV-001
    const issueCount = await Issue.countDocuments({ projectId });
    const issueKey = `${project.projectKey}-${String(issueCount + 1).padStart(3, "0")}`;

    const issue = await Issue.create({
      projectId,
      issueKey,
      title: title.trim(),
      description: description?.trim() || "",
      reporterId: req.user._id,
      assigneeId: assigneeId || null,
      priority: issuePriority,
      status: "open",
      dueDate: dueDate || undefined,
    });

    await ActivityLog.create({
      issueId: issue._id,
      actorId: req.user._id,
      action: "issue_created",
      field: "issue",
      newValue: issue.title,
    });

    return res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET PROJECT ISSUES
// ==========================================
export const getProjectIssues = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { status, priority, assigneeId, search } = req.query;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId,
      userId: req.user._id,
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
      });
    }

    const filter = { projectId };

    if (status) {
      if (!["open", "in_progress", "resolved", "closed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue status",
        });
      }
      filter.status = status;
    }

    if (priority) {
      if (!["low", "medium", "high", "critical"].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue priority",
        });
      }
      filter.priority = priority;
    }

    if (assigneeId) {
      if (!mongoose.isValidObjectId(assigneeId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }
      filter.assigneeId = assigneeId;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { issueKey: { $regex: search, $options: "i" } },
      ];
    }

    const issues = await Issue.find(filter)
      .populate("reporterId", "name email")
      .populate("assigneeId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: issues.length,
      data: { issues },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET ISSUE BY ID
// ==========================================
export const getIssueById = async (req, res, next) => {
  try {
    const { issueId } = req.params;

    if (!mongoose.isValidObjectId(issueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    const issue = await Issue.findById(issueId)
      .populate("reporterId", "name email")
      .populate("assigneeId", "name email");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId: issue.projectId,
      userId: req.user._id,
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
      });
    }

    return res.status(200).json({
      success: true,
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE ISSUE
// ==========================================
export const updateIssue = async (req, res, next) => {
  try {
    const { issueId } = req.params;
    const { title, description, status, priority, assigneeId, dueDate } =
      req.body;

    if (!mongoose.isValidObjectId(issueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    const issue = await Issue.findById(issueId);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId: issue.projectId,
      userId: req.user._id,
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
      });
    }

    const project = await Project.findById(issue.projectId);

    if (!project || project.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Cannot update issues in an archived project",
      });
    }

    const activityEntries = [];

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: "Issue title must contain at least 3 characters",
        });
      }
      issue.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 5000) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue description",
        });
      }
      issue.description = description.trim();
    }

    if (status !== undefined) {
      const validStatuses = ["open", "in_progress", "resolved", "closed"];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue status",
        });
      }

      if (issue.status !== status) {
        activityEntries.push({
          issueId: issue._id,
          actorId: req.user._id,
          action: "status_changed",
          field: "status",
          oldValue: issue.status,
          newValue: status,
        });

        issue.status = status;
      }
    }

    if (priority !== undefined) {
      const validPriorities = ["low", "medium", "high", "critical"];

      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid issue priority",
        });
      }

      if (issue.priority !== priority) {
        activityEntries.push({
          issueId: issue._id,
          actorId: req.user._id,
          action: "priority_changed",
          field: "priority",
          oldValue: issue.priority,
          newValue: priority,
        });

        issue.priority = priority;
      }
    }

    if (assigneeId !== undefined) {
      if (assigneeId !== null && !mongoose.isValidObjectId(assigneeId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignee ID",
        });
      }

      if (assigneeId) {
        const assigneeMembership = await ProjectMember.findOne({
          projectId: issue.projectId,
          userId: assigneeId,
        });

        if (!assigneeMembership) {
          return res.status(400).json({
            success: false,
            message: "Assignee must be a member of this project",
          });
        }
      }

      const oldAssignee = issue.assigneeId?.toString() || null;

      if (oldAssignee !== assigneeId) {
        activityEntries.push({
          issueId: issue._id,
          actorId: req.user._id,
          action: "assignee_changed",
          field: "assigneeId",
          oldValue: oldAssignee,
          newValue: assigneeId || null,
        });

        issue.assigneeId = assigneeId || null;
      }
    }

    if (dueDate !== undefined) {
      if (dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date",
        });
      }
      issue.dueDate = dueDate || null;
    }

    await issue.save();

    if (activityEntries.length > 0) {
      await ActivityLog.insertMany(activityEntries);
    }

    const updatedIssue = await Issue.findById(issue._id)
      .populate("reporterId", "name email")
      .populate("assigneeId", "name email");

    return res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      data: { issue: updatedIssue },
    });
  } catch (error) {
    next(error);
  }
};
