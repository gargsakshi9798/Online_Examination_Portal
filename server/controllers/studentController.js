const User   = require("../models/User");
const Quiz   = require("../models/Quiz");
const Result = require("../models/Result");
const { notifyAllAdmins, createNotification } = require("./notificationController");

// GET /api/student/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/student/profile
const updateProfile = async (req, res) => {
  try {
    const { name, email, mobile, address, college, course, branch, profilePhoto } = req.body;

    // Validate base64 photo size (~2MB max)
    if (profilePhoto && profilePhoto.length > 3_500_000) {
      return res.status(400).json({ message: "Photo size too large. Please use an image under 2MB." });
    }

    const updateFields = { name, email, mobile, address, college, course, branch };
    if (profilePhoto !== undefined) updateFields.profilePhoto = profilePhoto;

    const updated = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true, runValidators: true }
    ).select("-__v");

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/student/quiz
const getQuizQuestions = async (req, res) => {
  try {
    // Send questions WITHOUT correctAnswer so student can't cheat
    const questions = await Quiz.find().select("-correctAnswer -__v");

    res.status(200).json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/student/submit
const submitQuiz = async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: "answers array is required" });
    }

    const { timeTaken = 0 } = req.body;

    // Fetch all questions with correct answers to calculate score
    const questions = await Quiz.find().select("correctAnswer");

    let score = 0;
    questions.forEach((q, index) => {
      if (answers[index] && answers[index] === q.correctAnswer) {
        score += 1;
      }
    });

    const result = await Result.create({
      userId: req.user.id,
      score,
      total: questions.length,
      timeTaken: Math.max(0, Number(timeTaken) || 0),
      answers,
    });

    const total      = questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed     = percentage >= 50;

    // ── Notify the student: exam result ───────────────────────────────────────
    await createNotification({
      userId:  req.user.id,
      role:    "student",
      type:    "exam_result",
      title:   passed ? "🎉 Exam Passed!" : "📋 Exam Result",
      message: `You scored ${score}/${total} (${percentage}%). ${passed ? "Congratulations, you passed!" : "Better luck next time. Review your answers."}`,
      link:    "/student/result",
      refId:   result._id,
      refModel:"Result",
    });

    // ── Notify all admins: exam submitted ─────────────────────────────────────
    const submitter = await require("../models/User").findById(req.user.id).select("name username");
    await notifyAllAdmins({
      type:    "exam_submitted",
      title:   "Exam Submitted",
      message: `${submitter?.name || submitter?.username || "A student"} scored ${score}/${total} (${percentage}%).`,
      link:    "/admin/results",
      refId:   result._id,
      refModel:"Result",
    });

    res.status(201).json({
      message: "Quiz submitted successfully",
      score,
      total,
      result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/student/history
const getExamHistory = async (req, res) => {
  try {
    const history = await Result.find({ userId: req.user.id })
      .select("-__v")
      .sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getQuizQuestions,
  submitQuiz,
  getExamHistory,
};
