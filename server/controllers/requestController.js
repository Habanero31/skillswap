const ExchangeRequest = require("../models/ExchangeRequest");
const User = require("../models/User");

const USER_FIELDS = "name email college department academicYear bio skillsOffered skillsWanted";

const populateUsers = (query) =>
  query.populate("sender", USER_FIELDS).populate("receiver", USER_FIELDS);

// POST /api/requests
const sendRequest = async (req, res) => {
  try {
    const { receiverId, offeredSkill, requestedSkill, message } = req.body;

    if (!receiverId || !offeredSkill || !requestedSkill) {
      return res
        .status(400)
        .json({ message: "receiverId, offeredSkill and requestedSkill are required" });
    }
    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot send a request to yourself" });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) return res.status(404).json({ message: "Student not found" });

    const has = (list, skill) =>
      list.some((s) => s.toLowerCase() === skill.trim().toLowerCase());

    if (!has(req.user.skillsOffered, offeredSkill)) {
      return res.status(400).json({ message: "You don't offer that skill" });
    }
    if (!has(receiver.skillsOffered, requestedSkill)) {
      return res.status(400).json({ message: "That student doesn't offer the requested skill" });
    }

    const duplicate = await ExchangeRequest.findOne({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill,
      requestedSkill,
      status: "pending",
    });
    if (duplicate) {
      return res.status(400).json({ message: "A pending request already exists" });
    }

    const request = await ExchangeRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill,
      requestedSkill,
      message,
    });
    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// GET /api/requests/incoming
const getIncoming = async (req, res) => {
  try {
    const list = await populateUsers(
      ExchangeRequest.find({ receiver: req.user._id }).sort({ createdAt: -1 })
    );
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/requests/sent
const getSent = async (req, res) => {
  try {
    const list = await populateUsers(
      ExchangeRequest.find({ sender: req.user._id }).sort({ createdAt: -1 })
    );
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/requests/exchanges  (accepted + completed, either side)
const getExchanges = async (req, res) => {
  try {
    const list = await populateUsers(
      ExchangeRequest.find({
        status: { $in: ["accepted", "completed"] },
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
      }).sort({ updatedAt: -1 })
    );
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Shared logic for accept / reject / cancel / complete
const changeStatus = (newStatus, who, requiredCurrent) => async (req, res) => {
  try {
    const request = await ExchangeRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    const me = req.user._id.toString();
    const isSender = request.sender.toString() === me;
    const isReceiver = request.receiver.toString() === me;

    const allowed =
      (who === "receiver" && isReceiver) ||
      (who === "sender" && isSender) ||
      (who === "either" && (isSender || isReceiver));
    if (!allowed) {
      return res.status(403).json({ message: "You are not allowed to do this" });
    }

    if (request.status !== requiredCurrent) {
      return res
        .status(400)
        .json({ message: `Request must be ${requiredCurrent}, but it is ${request.status}` });
    }

    request.status = newStatus;
    await request.save();
    res.json(request);
  } catch (error) {
    res.status(400).json({ message: "Invalid request id" });
  }
};

const acceptRequest = changeStatus("accepted", "receiver", "pending");
const rejectRequest = changeStatus("rejected", "receiver", "pending");
const cancelRequest = changeStatus("cancelled", "sender", "pending");
const completeRequest = changeStatus("completed", "either", "accepted");

module.exports = {
  sendRequest,
  getIncoming,
  getSent,
  getExchanges,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
};