
import mongoose from "mongoose";

import Issue from "../models/issue.model.js";
import Comment from "../models/comment.model.js";
import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";
import ActivityLog from "../models/activityLog.model.js";

// CREATE COMMENT
export const createComment = async (req, res, next) => {
  try {
    const { issueId } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(issueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    if (
      typeof content !== "string" ||
      content.trim().length === 0 ||
      content.trim().length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 1-2000 characters",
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

    // Prevent comments on archived projects
    const project = await Project.findById(issue.projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (project.status === "archived") {
      return res.status(403).json({
        success: false,
        message: "Cannot add comments to an archived project",
      });
    }

    const comment = await Comment.create({
      issueId,
      authorId: req.user._id,
      content: content.trim(),
    });

    await ActivityLog.create({
      issueId,
      actorId: req.user._id,
      action: "comment_added",
      field: "comment",
      oldValue: null,
      newValue: "Comment added",
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("authorId", "name email");

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: { comment: populatedComment },
    });
  } catch (error) {
    next(error);
  }
};

// GET ISSUE COMMENTS
export const getIssueComments = async (req, res, next) => {
  try {
    const { issueId } = req.params;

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

    const comments = await Comment.find({ issueId })
      .populate("authorId", "name email")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: { comments },
    });
  } catch (error) {
    next(error);
  }
};

// GET ISSUE ACTIVITY HISTORY
export const getIssueActivity = async (req, res, next) => {
  try {
    const { issueId } = req.params;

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

    const activities = await ActivityLog.find({ issueId })
      .populate("actorId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: { activities },
    });
  } catch (error) {
    next(error);
  }
};
