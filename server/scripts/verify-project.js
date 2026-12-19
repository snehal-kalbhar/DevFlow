
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../src/config/db.js";

import Project from "../src/models/project.model.js";
import ProjectMember from "../src/models/projectMember.model.js";

const verifyProject = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({
      projectKey: "DEV",
    });

    if (!project) {
      console.log("Project not found.");
      return;
    }

    console.log("\nProject document:");
    console.log({
      name: project.name,
      projectKey: project.projectKey,
      status: project.status,
      createdBy: project.createdBy.toString(),
    });

    const membership = await ProjectMember.findOne({
      projectId: project._id,
      userId: project.createdBy,
    });

    console.log("\nOwner membership:");

    if (membership) {
      console.log({
        projectId: membership.projectId.toString(),
        userId: membership.userId.toString(),
        role: membership.role,
      });
    } else {
      console.log("Owner membership not found.");
    }
  } catch (error) {
    console.error("Verification failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

verifyProject();

import Project from "../models/project.model.js";
import ProjectMember from "../models/projectMember.model.js";

// Get projects belonging to the authenticated user
export const getMyProjects = async (req, res, next) => {
  try {
    // 1. Find all project memberships of the logged-in user
    const memberships = await ProjectMember.find({
      userId: req.user._id,
    }).select("projectId role");

    // 2. Extract project IDs from membership records
    const projectIds = memberships.map(
      (membership) => membership.projectId
    );

    // 3. Retrieve active projects
    const projects = await Project.find({
      _id: { $in: projectIds },
      status: "active",
    })
      .sort({ createdAt: -1 })
      .select("name description projectKey createdBy status createdAt");

    // 4. Include the user's role in each project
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

    // 5. Return projects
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
