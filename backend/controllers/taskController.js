const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");

const taskPopulateOptions = [
  { path: "project", select: "name" },
  { path: "assignedTo", select: "name email" },
  { path: "createdBy", select: "name email" },
];

const validStatuses = ["To Do", "In Progress", "Done"];
const validPriorities = ["Low", "Medium", "High"];

const isSameId = (firstId, secondId) => {
  return firstId.toString() === secondId.toString();
};

const isProjectMember = (project, userId) => {
  return project.members.some((memberId) => isSameId(memberId, userId));
};

const getProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);

  if (!project) {
    return { errorStatus: 404, errorMessage: "Project not found" };
  }

  if (!isProjectMember(project, userId)) {
    return { errorStatus: 403, errorMessage: "You are not a member of this project" };
  }

  return {
    project,
    isAdmin: isSameId(project.admin, userId),
  };
};

const getTaskAccess = async (taskId, userId) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return { errorStatus: 404, errorMessage: "Task not found" };
  }

  const { project, isAdmin, errorStatus, errorMessage } = await getProjectAccess(
    task.project,
    userId
  );

  if (!project) {
    return { errorStatus, errorMessage };
  }

  const isAssignedUser = isSameId(task.assignedTo, userId);

  if (!isAdmin && !isAssignedUser) {
    return { errorStatus: 403, errorMessage: "You can view assigned tasks only" };
  }

  return { task, project, isAdmin, isAssignedUser };
};

const findPopulatedTask = async (taskId) => {
  return Task.findById(taskId).populate(taskPopulateOptions);
};

const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, status, assignedTo } = req.body;

    if (!title || !dueDate || !assignedTo) {
      return res.status(400).json({ message: "Title, due date, and assigned user are required" });
    }

    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Priority must be Low, Medium, or High" });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status must be To Do, In Progress, or Done" });
    }

    const { project, isAdmin, errorStatus, errorMessage } = await getProjectAccess(
      req.params.projectId,
      req.user._id
    );

    if (!project) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    if (!isAdmin) {
      return res.status(403).json({ message: "Only the project admin can create tasks" });
    }

    const assignedUser = await User.findById(assignedTo);

    if (!assignedUser) {
      return res.status(404).json({ message: "Assigned user not found" });
    }

    if (!isProjectMember(project, assignedUser._id)) {
      return res.status(400).json({ message: "Assigned user must be a project member" });
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,
      status,
      project: project._id,
      assignedTo,
      createdBy: req.user._id,
    });

    res.status(201).json({
      message: "Task created successfully",
      task: await findPopulatedTask(task._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

const getProjectTasks = async (req, res) => {
  try {
    const { project, isAdmin, errorStatus, errorMessage } = await getProjectAccess(
      req.params.projectId,
      req.user._id
    );

    if (!project) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    const filter = { project: project._id };

    if (!isAdmin) {
      filter.assignedTo = req.user._id;
    }

    const tasks = await Task.find(filter).populate(taskPopulateOptions).sort({ createdAt: -1 });

    res.json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const { task, errorStatus, errorMessage } = await getTaskAccess(
      req.params.taskId,
      req.user._id
    );

    if (!task) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    res.json({
      task: await findPopulatedTask(task._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch task", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { task, project, isAdmin, errorStatus, errorMessage } = await getTaskAccess(
      req.params.taskId,
      req.user._id
    );

    if (!task) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    if (!isAdmin) {
      return res.status(403).json({ message: "Only the project admin can update task details" });
    }

    const { title, description, dueDate, priority, status, assignedTo } = req.body;

    if (priority && !validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Priority must be Low, Medium, or High" });
    }

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status must be To Do, In Progress, or Done" });
    }

    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);

      if (!assignedUser) {
        return res.status(404).json({ message: "Assigned user not found" });
      }

      if (!isProjectMember(project, assignedUser._id)) {
        return res.status(400).json({ message: "Assigned user must be a project member" });
      }

      task.assignedTo = assignedTo;
    }

    task.title = title || task.title;
    task.description = description === undefined ? task.description : description;
    task.dueDate = dueDate || task.dueDate;
    task.priority = priority || task.priority;
    task.status = status || task.status;

    const updatedTask = await task.save();

    res.json({
      message: "Task updated successfully",
      task: await findPopulatedTask(updatedTask._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status must be To Do, In Progress, or Done" });
    }

    const { task, errorStatus, errorMessage } = await getTaskAccess(
      req.params.taskId,
      req.user._id
    );

    if (!task) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    task.status = status;
    const updatedTask = await task.save();

    res.json({
      message: "Task status updated successfully",
      task: await findPopulatedTask(updatedTask._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update task status", error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { task, isAdmin, errorStatus, errorMessage } = await getTaskAccess(
      req.params.taskId,
      req.user._id
    );

    if (!task) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    if (!isAdmin) {
      return res.status(403).json({ message: "Only the project admin can delete tasks" });
    }

    await task.deleteOne();

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
};

module.exports = {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
