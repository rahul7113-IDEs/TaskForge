const Project = require("../models/Project");
const Task = require("../models/Task");

const statusValues = ["To Do", "In Progress", "Done"];

const isSameId = (firstId, secondId) => {
  return firstId.toString() === secondId.toString();
};

const getEmptyStatusCounts = () => {
  return statusValues.reduce((counts, status) => {
    counts[status] = 0;
    return counts;
  }, {});
};

const buildDashboardStats = (tasks) => {
  const now = new Date();
  const tasksByStatus = getEmptyStatusCounts();
  const tasksPerUserMap = {};

  tasks.forEach((task) => {
    tasksByStatus[task.status] += 1;

    const assignedUserId = task.assignedTo?._id?.toString() || "unassigned";
    const assignedUserName = task.assignedTo?.name || "Unassigned";

    if (!tasksPerUserMap[assignedUserId]) {
      tasksPerUserMap[assignedUserId] = {
        userId: assignedUserId,
        name: assignedUserName,
        total: 0,
      };
    }

    tasksPerUserMap[assignedUserId].total += 1;
  });

  const overdueTasks = tasks.filter((task) => {
    return task.status !== "Done" && new Date(task.dueDate) < now;
  });

  return {
    totalTasks: tasks.length,
    tasksByStatus,
    tasksPerUser: Object.values(tasksPerUserMap),
    overdueTasks,
  };
};

const getDashboard = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id });
    const adminProjectIds = [];
    const memberProjectIds = [];

    projects.forEach((project) => {
      if (isSameId(project.admin, req.user._id)) {
        adminProjectIds.push(project._id);
      } else {
        memberProjectIds.push(project._id);
      }
    });

    const tasks = await Task.find({
      $or: [
        { project: { $in: adminProjectIds } },
        { project: { $in: memberProjectIds }, assignedTo: req.user._id },
      ],
    })
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ dueDate: 1 });

    res.json({
      projectCount: projects.length,
      ...buildDashboardStats(tasks),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard", error: error.message });
  }
};

const getProjectDashboard = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMember = project.members.some((memberId) => isSameId(memberId, req.user._id));

    if (!isMember) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    const isAdmin = isSameId(project.admin, req.user._id);
    const filter = { project: project._id };

    if (!isAdmin) {
      filter.assignedTo = req.user._id;
    }

    const tasks = await Task.find(filter)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ dueDate: 1 });

    res.json({
      projectId: project._id,
      projectName: project.name,
      role: isAdmin ? "Admin" : "Member",
      ...buildDashboardStats(tasks),
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch project dashboard", error: error.message });
  }
};

module.exports = {
  getDashboard,
  getProjectDashboard,
};
