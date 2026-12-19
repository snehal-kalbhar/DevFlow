
import mongoose from "mongoose";

import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";

// ==========================================
// CREATE PROJECT
// ==========================================
export const createProject = async (req, res, next) => {
  const { name, description, projectKey } = req.body;

  if (typeof name !== "string" || name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: "Project name must contain at least 2 characters",
    });
  }

  if (
    typeof projectKey !== "string" ||
    !/^[A-Za-z][A-Za-z0-9]{1,9}$/.test(projectKey.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Project key must contain 2-10 characters, start with a letter, and contain only letters and numbers",
    });
  }

  if (
    description !== undefined &&
    (typeof description !== "string" || description.trim().length > 1000)
  ) {
    return res.status(400).json({
      success: false,
      message: "Description must be a string of maximum 1000 characters",
    });
  }

  const normalizedProjectKey = projectKey.trim().toUpperCase();

  const session = await mongoose.startSession();

  try {
    let createdProject;

    await session.withTransaction(async () => {
      const [project] = await Project.create(
        [{
          name: name.trim(),
          description: description?.trim() || "",
          projectKey: normalizedProjectKey,
          createdBy: req.user._id,
        }],
        { session }
      );

      await ProjectMember.create(
        [{
          projectId: project._id,
          userId: req.user._id,
          role: "owner",
        }],
        { session }
      );

      createdProject = project;
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: {
        project: {
          id: createdProject._id,
          name: createdProject.name,
          description: createdProject.description,
          projectKey: createdProject.projectKey,
          createdBy: createdProject.createdBy,
          status: createdProject.status,
          createdAt: createdProject.createdAt,
        },
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A project with this key already exists",
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

// ==========================================
// GET MY PROJECTS
// ==========================================
export const getMyProjects = async (req, res, next) => {
  try {
    const memberships = await ProjectMember.find({
      userId: req.user._id,
    }).select("projectId role");

    const projectIds = memberships.map(
      (membership) => membership.projectId
    );

    const projects = await Project.find({
      _id: { $in: projectIds },
      status: "active",
    })
      .sort({ createdAt: -1 })
      .select("name description projectKey createdBy status createdAt");

    const roleMap = new Map(
      memberships.map((membership) => [
        membership.projectId.toString(),
        membership.role,
      ])
    );

    const formattedProjects = projects.map((project) => ({
      id: project._id,
      name: project.name,
      description: project.description,
      projectKey: project.projectKey,
      createdBy: project.createdBy,
      status: project.status,
      role: roleMap.get(project._id.toString()),
      createdAt: project.createdAt,
    }));

    return res.status(200).json({
      success: true,
      count: formattedProjects.length,
      data: {
        projects: formattedProjects,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET PROJECT BY ID
// ==========================================
export const getProjectById = async (req, res, next) => {
  try {
    const { projectId } = req.params;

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

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        project,
        role: membership.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE PROJECT
// ==========================================
export const updateProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { name, description } = req.body;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId,
      userId: req.user._id,
      role: { $in: ["owner", "manager"] },
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Only project owners and managers can update projects",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (project.status === "archived") {
      return res.status(400).json({
        success: false,
        message: "Archived projects cannot be updated",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Project name must contain at least 2 characters",
        });
      }

      project.name = name.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must be a string of maximum 1000 characters",
        });
      }

      project.description = description.trim();
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ARCHIVE PROJECT
// ==========================================
export const archiveProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const membership = await ProjectMember.findOne({
      projectId,
      userId: req.user._id,
      role: "owner",
    });

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Only the project owner can archive this project",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (project.status === "archived") {
      return res.status(400).json({
        success: false,
        message: "Project is already archived",
      });
    }

    project.status = "archived";
    project.deletedAt = new Date();

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project archived successfully",
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};
