const express = require("express");
const {
  sendRequest,
  getIncoming,
  getSent,
  getExchanges,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(protect);

router.post("/", sendRequest);
router.get("/incoming", getIncoming);
router.get("/sent", getSent);
router.get("/exchanges", getExchanges);
router.put("/:id/accept", acceptRequest);
router.put("/:id/reject", rejectRequest);
router.put("/:id/cancel", cancelRequest);
router.put("/:id/complete", completeRequest);

module.exports = router;