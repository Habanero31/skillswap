const express = require("express");
const {
  createReview,
  getUserReviews,
  getMyReviews,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);

router.post("/", createReview);
router.get("/mine", getMyReviews);
router.get("/user/:userId", getUserReviews);

module.exports = router;