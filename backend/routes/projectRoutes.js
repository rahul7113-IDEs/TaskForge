const express = require("express");
const {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require("../controllers/projectController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/").post(createProject).get(getMyProjects);
router.route("/:projectId").get(getProjectById).put(updateProject).delete(deleteProject);
router.post("/:projectId/members", addMember);
router.delete("/:projectId/members/:memberId", removeMember);

module.exports = router;
