const express = require("express");
const {
  createTask,
  getProjectTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/projects/:projectId/tasks", protect, createTask);
router.get("/projects/:projectId/tasks", protect, getProjectTasks);
router.get("/tasks/:taskId", protect, getTaskById);
router.put("/tasks/:taskId", protect, updateTask);
router.patch("/tasks/:taskId/status", protect, updateTaskStatus);
router.delete("/tasks/:taskId", protect, deleteTask);

module.exports = router;
