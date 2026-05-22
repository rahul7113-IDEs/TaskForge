const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");

const projectPopulateOptions = [
  { path: "admin", select: "name email" },
  { path: "members", select: "name email" },
];

const isSameId = (firstId, secondId) => {
  return firstId.toString() === secondId.toString();
};

const findProjectForUser = async (projectId, userId) => {
  const project = await Project.findById(projectId).populate(projectPopulateOptions);

  if (!project) {
    return { errorStatus: 404, errorMessage: "Project not found" };
  }

  const isMember = project.members.some((member) => isSameId(member._id, userId));

  if (!isMember) {
    return { errorStatus: 403, errorMessage: "You are not a member of this project" };
  }

  return { project };
};

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const project = await Project.create({
      name,
      description,
      admin: req.user._id,
      members: [req.user._id],
    });

    const populatedProject = await Project.findById(project._id).populate(projectPopulateOptions);

    res.status(201).json({
      message: "Project created successfully",
      project: populatedProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create project", error: error.message });
  }
};

const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate(projectPopulateOptions)
      .sort({ createdAt: -1 });

    res.json({
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch projects", error: error.message });
  }
};

const getProjectById = async (req, res) => {
  try {
    const { project, errorStatus, errorMessage } = await findProjectForUser(
      req.params.projectId,
      req.user._id
    );

    if (!project) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch project", error: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isSameId(project.admin, req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can update this project" });
    }

    project.name = req.body.name || project.name;
    project.description =
      req.body.description === undefined ? project.description : req.body.description;

    const updatedProject = await project.save();
    const populatedProject = await Project.findById(updatedProject._id).populate(
      projectPopulateOptions
    );

    res.json({
      message: "Project updated successfully",
      project: populatedProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update project", error: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isSameId(project.admin, req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can delete this project" });
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete project", error: error.message });
  }
};

const addMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Member email is required" });
    }

    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isSameId(project.admin, req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can add members" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "No user found with this email" });
    }

    const isAlreadyMember = project.members.some((memberId) => isSameId(memberId, user._id));

    if (isAlreadyMember) {
      return res.status(400).json({ message: "User is already a project member" });
    }

    project.members.push(user._id);
    const updatedProject = await project.save();
    const populatedProject = await Project.findById(updatedProject._id).populate(
      projectPopulateOptions
    );

    res.json({
      message: "Member added successfully",
      project: populatedProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to add member", error: error.message });
  }
};

const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (!isSameId(project.admin, req.user._id)) {
      return res.status(403).json({ message: "Only the project admin can remove members" });
    }

    if (isSameId(project.admin, req.params.memberId)) {
      return res.status(400).json({ message: "Project admin cannot be removed" });
    }

    const isMember = project.members.some((memberId) => isSameId(memberId, req.params.memberId));

    if (!isMember) {
      return res.status(404).json({ message: "User is not a project member" });
    }

    project.members = project.members.filter(
      (memberId) => !isSameId(memberId, req.params.memberId)
    );

    const updatedProject = await project.save();
    const populatedProject = await Project.findById(updatedProject._id).populate(
      projectPopulateOptions
    );

    res.json({
      message: "Member removed successfully",
      project: populatedProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove member", error: error.message });
  }
};

module.exports = {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
