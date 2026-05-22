const express = require("express");
const {
  getDashboard,
  getProjectDashboard,
} = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard", protect, getDashboard);
router.get("/projects/:projectId/dashboard", protect, getProjectDashboard);

module.exports = router;
