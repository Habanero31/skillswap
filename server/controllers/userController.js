const User = require("../models/User");
const { calculateMatch } = require("../utils/matching");
// GET /api/users/profile  (my profile)
const getMyProfile = async (req, res) => {
  res.json(req.user);
};

// PUT /api/users/profile  (update my profile)
const updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "college", "department", "academicYear", "bio", "profilePicture"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });
    await req.user.save();
    res.json(req.user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// POST /api/users/skills  body: { type: "offered" | "wanted", skill: "Java" }
const addSkill = async (req, res) => {
  try {
    const { type, skill } = req.body;
    if (!["offered", "wanted"].includes(type)) {
      return res.status(400).json({ message: "Type must be 'offered' or 'wanted'" });
    }
    if (!skill || !skill.trim()) {
      return res.status(400).json({ message: "Skill is required" });
    }
    const cleanSkill = skill.trim();
    const field = type === "offered" ? "skillsOffered" : "skillsWanted";

    const exists = req.user[field].some(
      (s) => s.toLowerCase() === cleanSkill.toLowerCase()
    );
    if (exists) {
      return res.status(400).json({ message: "Skill already added" });
    }

    req.user[field].push(cleanSkill);
    await req.user.save();
    res.status(201).json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/users/skills  body: { type, skill }
const removeSkill = async (req, res) => {
  try {
    const { type, skill } = req.body;
    if (!["offered", "wanted"].includes(type)) {
      return res.status(400).json({ message: "Type must be 'offered' or 'wanted'" });
    }
    const field = type === "offered" ? "skillsOffered" : "skillsWanted";
    req.user[field] = req.user[field].filter(
      (s) => s.toLowerCase() !== (skill || "").toLowerCase()
    );
    await req.user.save();
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users?search=&skill=&department=&year=
// Explore other students (excludes me)
const exploreStudents = async (req, res) => {
  try {
    const { search, skill, department, year } = req.query;
    const filter = { _id: { $ne: req.user._id } };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { skillsOffered: { $regex: search, $options: "i" } },
        { skillsWanted: { $regex: search, $options: "i" } },
      ];
    }
    if (skill) filter.skillsOffered = { $regex: skill, $options: "i" };
    if (department) filter.department = { $regex: department, $options: "i" };
    if (year) filter.academicYear = year;

    const students = await User.find(filter).sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/:id  (view another student's profile)
const getStudentById = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    res.status(400).json({ message: "Invalid student id" });
  }
};
// GET /api/users/matches/suggestions
const getMatches = async (req, res) => {
  try {
    const others = await User.find({ _id: { $ne: req.user._id } });

    const matches = [];
    others.forEach((student) => {
      const result = calculateMatch(req.user, student);
      if (result) matches.push({ student, ...result });
    });

    matches.sort((a, b) => b.score - a.score); // best match first
    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = {
  getMyProfile,
  updateProfile,
  addSkill,
  removeSkill,
  exploreStudents,
  getStudentById,
  getMatches,
};