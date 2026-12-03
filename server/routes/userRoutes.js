const express = require("express");
const {
  getMyProfile,
  updateProfile,
  addSkill,
  removeSkill,
  exploreStudents,
  getStudentById,
  getMatches,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // every route below requires login
router.get("/matches/suggestions", getMatches);
router.get("/profile", getMyProfile);
router.put("/profile", updateProfile);
router.post("/skills", addSkill);
router.delete("/skills", removeSkill);
router.get("/", exploreStudents);
router.get("/:id", getStudentById); // keep this LAST so it doesn't catch "/profile"

module.exports = router;