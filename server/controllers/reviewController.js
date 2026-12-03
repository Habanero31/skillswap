const Review = require("../models/Review");
const ExchangeRequest = require("../models/ExchangeRequest");

// POST /api/reviews   body: { exchangeId, rating, comment }
const createReview = async (req, res) => {
  try {
    const { exchangeId, rating, comment } = req.body;

    if (!exchangeId || !rating) {
      return res.status(400).json({ message: "exchangeId and rating are required" });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const exchange = await ExchangeRequest.findById(exchangeId);
    if (!exchange) return res.status(404).json({ message: "Exchange not found" });

    if (exchange.status !== "completed") {
      return res.status(400).json({ message: "You can only review completed exchanges" });
    }

    const me = req.user._id.toString();
    const isSender = exchange.sender.toString() === me;
    const isReceiver = exchange.receiver.toString() === me;
    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "You were not part of this exchange" });
    }

    // The person being reviewed is the other participant
    const reviewee = isSender ? exchange.receiver : exchange.sender;

    const already = await Review.findOne({ exchange: exchangeId, reviewer: req.user._id });
    if (already) {
      return res.status(400).json({ message: "You already reviewed this exchange" });
    }

    const review = await Review.create({
      exchange: exchangeId,
      reviewer: req.user._id,
      reviewee,
      rating,
      comment,
    });
    res.status(201).json(review);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "You already reviewed this exchange" });
    }
    res.status(400).json({ message: error.message });
  }
};

// GET /api/reviews/user/:userId  -> reviews about a student + average rating
const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate("reviewer", "name department academicYear")
      .sort({ createdAt: -1 });

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = reviews.length ? Number((total / reviews.length).toFixed(1)) : 0;

    res.json({ averageRating, totalReviews: reviews.length, reviews });
  } catch (error) {
    res.status(400).json({ message: "Invalid student id" });
  }
};

// GET /api/reviews/mine -> reviews I received and reviews I wrote
const getMyReviews = async (req, res) => {
  try {
    const received = await Review.find({ reviewee: req.user._id })
      .populate("reviewer", "name department academicYear")
      .sort({ createdAt: -1 });

    const given = await Review.find({ reviewer: req.user._id })
      .populate("reviewee", "name department academicYear")
      .sort({ createdAt: -1 });

    const total = received.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = received.length ? Number((total / received.length).toFixed(1)) : 0;

    res.json({ averageRating, received, given });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getUserReviews, getMyReviews };