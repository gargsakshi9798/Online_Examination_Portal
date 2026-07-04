const User                  = require("../models/User");
const Quiz                  = require("../models/Quiz");
const Result                = require("../models/Result");
const ActivityLog           = require("../models/ActivityLog");
const ForgotPasswordRequest = require("../models/ForgotPasswordRequest");
const { notifyAllAdmins, createNotification } = require("./notificationController");

// ── Dashboard ─────────────────────────────────────────────────────────────────

const getDashboardStats = async (req, res) => {
  try {
    // Core counts
    const totalRegisteredUsers  = await User.countDocuments({ role: "student" });
    const totalQuestions        = await Quiz.countDocuments();
    const totalResultsGenerated = await Result.countDocuments();

    // Total exam attempts = total result documents (one per attempt)
    const totalExamAttempts = totalResultsGenerated;

    // Total exams conducted = distinct exam sessions (unique examSessionId in ActivityLog)
    const examSessionsAgg = await ActivityLog.aggregate([
      { $group: { _id: "$examSessionId" } },
      { $count: "count" },
    ]);
    const totalExamsConducted = examSessionsAgg[0]?.count || 0;

    // Recent activities: last 10 activity log entries with student info
    const recentActivities = await ActivityLog.find()
      .populate("userId", "name username")
      .sort({ updatedAt: -1 })
      .limit(10)
      .select("userId riskLevel totalViolations examStartedAt examEndedAt updatedAt");

    res.status(200).json({
      totalRegisteredUsers,
      totalQuestions,
      totalExamsConducted,
      totalExamAttempts,
      totalResultsGenerated,
      recentActivities,
      // keep legacy keys so existing code doesn't break
      totalStudents: totalRegisteredUsers,
      totalResults:  totalResultsGenerated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Admin Profile ─────────────────────────────────────────────────────────────
const getAdminProfile = async (req, res) => {
  try {
    const admin = await User.findById(req.user.id).select("-__v");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateAdminProfile = async (req, res) => {
  try {
    const { name, email, mobile, address, profilePhoto } = req.body;

    if (profilePhoto && profilePhoto.length > 3_500_000) {
      return res.status(400).json({ message: "Photo size too large. Please use an image under 2 MB." });
    }

    const updateFields = { name, email, mobile, address };
    if (profilePhoto !== undefined) updateFields.profilePhoto = profilePhoto;

    const updated = await User.findOneAndUpdate(
      { _id: req.user.id, role: "admin" },
      updateFields,
      { new: true, runValidators: true }
    ).select("-__v");

    if (!updated) return res.status(404).json({ message: "Admin not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Change Admin Password (DOB) ────────────────────────────────────────────────
const changeAdminPassword = async (req, res) => {
  try {
    const { currentDob, newDob } = req.body;

    if (!currentDob || !newDob) {
      return res.status(400).json({ message: "Current DOB and new DOB are required" });
    }

    // Validate date formats
    if (isNaN(new Date(currentDob).getTime()) || isNaN(new Date(newDob).getTime())) {
      return res.status(400).json({ message: "Invalid date format. Use YYYY-MM-DD." });
    }

    const admin = await User.findById(req.user.id);
    if (!admin || admin.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const inputCurrent = new Date(currentDob).toISOString().split("T")[0];
    const savedDob     = new Date(admin.dob).toISOString().split("T")[0];

    if (inputCurrent !== savedDob) {
      return res.status(401).json({ message: "Current password (DOB) is incorrect" });
    }

    const inputNew = new Date(newDob).toISOString().split("T")[0];
    if (inputNew === savedDob) {
      return res.status(400).json({ message: "New password must be different from current password" });
    }

    admin.dob = new Date(newDob);
    await admin.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Students ──────────────────────────────────────────────────────────────────
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-__v");
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addStudent = async (req, res) => {
  try {
    const { username, dob, name, email, mobile, address, college, course, branch } = req.body;

    if (!username || !dob) {
      return res.status(400).json({ message: "Username and Date of Birth are required" });
    }

    const existing = await User.findOne({ username });
    if (existing) return res.status(409).json({ message: "Username already exists" });

    const student = await User.create({
      username, dob: new Date(dob), role: "student",
      name: name || "", email: email || "", mobile: mobile || "",
      address: address || "", college: college || "", course: course || "", branch: branch || "",
    });

    // ── Notify all admins: new student registered ─────────────────────────────
    await notifyAllAdmins({
      type:    "new_student",
      title:   "New Student Registered",
      message: `${name || username} has been added to the portal.`,
      link:    "/admin/students",
      refId:   student._id,
      refModel:"User",
    });

    // ── Welcome notification for the student ──────────────────────────────────
    await createNotification({
      userId:  student._id,
      role:    "student",
      type:    "welcome",
      title:   "Welcome to WisdomQuantums!",
      message: `Hi ${name || username}, your account is ready. Read the instructions and take your exam.`,
      link:    "/student/exam-instructions",
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { username, dob, name, email, mobile, address, college, course, branch } = req.body;

    if (username) {
      const existing = await User.findOne({ username, _id: { $ne: req.params.id } });
      if (existing) return res.status(409).json({ message: "Username already taken by another user" });
    }

    const updateFields = { name, email, mobile, address, college, course, branch };
    if (username) updateFields.username = username;
    if (dob)      updateFields.dob      = new Date(dob);

    const updated = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      updateFields,
      { new: true, runValidators: true }
    ).select("-__v");

    if (!updated) return res.status(404).json({ message: "Student not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: "student" });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/students/:id  — single student profile
const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: "student" }).select("-__v");
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/students/:id/results  — exam history for a student
const getStudentExamHistory = async (req, res) => {
  try {
    const results = await Result.find({ userId: req.params.id })
      .select("-__v")
      .sort({ examDate: -1 });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/admin/students/:id/toggle-status  — activate / deactivate
const toggleStudentStatus = async (req, res) => {
  try {
    // First fetch current isActive (may be undefined for old documents)
    const student = await User.findOne({ _id: req.params.id, role: "student" }).select("isActive");
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Treat undefined (old docs) as true (active), then flip
    const currentlyActive = student.isActive !== false;
    const newStatus = !currentlyActive;

    await User.updateOne(
      { _id: req.params.id },
      { $set: { isActive: newStatus } }
    );

    res.status(200).json({
      message: `Student ${newStatus ? "activated" : "deactivated"} successfully`,
      isActive: newStatus,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Questions ─────────────────────────────────────────────────────────────────
const getAllQuestions = async (req, res) => {
  try {
    const questions = await Quiz.find().select("-__v").sort({ createdAt: -1 });
    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer, category, difficulty, subject } = req.body;

    if (!question || !options || !correctAnswer) {
      return res.status(400).json({ message: "question, options, and correctAnswer are required" });
    }
    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: "options must be an array with at least 2 items" });
    }
    if (!options.includes(correctAnswer)) {
      return res.status(400).json({ message: "correctAnswer must be one of the provided options" });
    }

    const newQuestion = await Quiz.create({
      question, options, correctAnswer,
      category:   category   || "General",
      difficulty: difficulty || "Medium",
      subject:    subject    || "",
    });
    res.status(201).json(newQuestion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const { question, options, correctAnswer, category, difficulty, subject } = req.body;

    if (options && correctAnswer && !options.includes(correctAnswer)) {
      return res.status(400).json({ message: "correctAnswer must be one of the provided options" });
    }

    const updated = await Quiz.findByIdAndUpdate(
      req.params.id,
      { question, options, correctAnswer, category, difficulty, subject },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Question not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const deleted = await Quiz.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Question not found" });
    res.status(200).json({ message: "Question deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/admin/questions/bulk-upload
const bulkUploadQuestions = async (req, res) => {
  try {
    const { questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "questions must be a non-empty array" });
    }

    const errors = [];
    const valid  = [];

    questions.forEach((q, i) => {
      const idx = i + 1;
      if (!q.question || typeof q.question !== "string" || q.question.trim().length < 5) {
        errors.push(`Item ${idx}: question is required and must be at least 5 characters`);
        return;
      }
      if (!Array.isArray(q.options) || q.options.length < 2) {
        errors.push(`Item ${idx}: options must be an array with at least 2 items`);
        return;
      }
      if (!q.correctAnswer || !q.options.includes(q.correctAnswer)) {
        errors.push(`Item ${idx}: correctAnswer must be one of the provided options`);
        return;
      }
      const allowed = ["Easy", "Medium", "Hard"];
      if (q.difficulty && !allowed.includes(q.difficulty)) {
        errors.push(`Item ${idx}: difficulty must be Easy, Medium, or Hard`);
        return;
      }
      valid.push({
        question:      q.question.trim(),
        options:       q.options.map(String),
        correctAnswer: q.correctAnswer,
        category:      q.category  || "General",
        difficulty:    q.difficulty || "Medium",
        subject:       q.subject   || "",
      });
    });

    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const inserted = await Quiz.insertMany(valid);
    res.status(201).json({ message: `${inserted.length} questions uploaded successfully`, count: inserted.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Results ───────────────────────────────────────────────────────────────────
const getAllResults = async (req, res) => {
  try {
    const results = await Result.find()
      .populate("userId", "name username email")
      .select("-__v")
      .sort({ createdAt: -1 });
    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── Forgot Password Requests ──────────────────────────────────────────────────

// GET /api/admin/forgot-requests
const getAllForgotRequests = async (req, res) => {
  try {
    const requests = await ForgotPasswordRequest.find()
      .populate("userId", "name username email mobile")
      .sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/forgot-requests/:id
// Body: { status, adminNote }
const updateForgotRequestStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!["pending", "resolved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }
    const updated = await ForgotPasswordRequest.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNote: adminNote || "",
        resolvedAt: status !== "pending" ? new Date() : null,
      },
      { new: true }
    ).populate("userId", "name username email mobile");

    if (!updated) return res.status(404).json({ message: "Request not found" });
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/forgot-requests/:id
const deleteForgotRequest = async (req, res) => {
  try {
    const deleted = await ForgotPasswordRequest.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Request not found" });
    res.status(200).json({ message: "Request deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  getStudentById,
  getStudentExamHistory,
  toggleStudentStatus,
  getAllQuestions,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  bulkUploadQuestions,
  getAllResults,
  // Forgot Password Requests
  getAllForgotRequests,
  updateForgotRequestStatus,
  deleteForgotRequest,
};
