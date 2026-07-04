const express        = require("express");
const rateLimit      = require("express-rate-limit");
const router         = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getProfile,
  updateProfile,
  getQuizQuestions,
  submitQuiz,
  getExamHistory,
} = require("../controllers/studentController");

const { getMyPermissions } = require("../controllers/roleController");
const { logViolation }     = require("../controllers/activityController");

// ── Rate limiter for quiz submission (prevent double-submits / abuse) ─────────
const submitLimiter = rateLimit({
  windowMs:        10 * 60 * 1000, // 10 minutes
  max:             5,
  message:         { message: "Too many submission attempts. Please wait before retrying." },
  standardHeaders: true,
  legacyHeaders:   false,
});

// ── Rate limiter for violation logs (prevent log flooding) ────────────────────
const logLimiter = rateLimit({
  windowMs:        1 * 60 * 1000,  // 1 minute
  max:             30,
  message:         { message: "Too many log requests." },
  standardHeaders: true,
  legacyHeaders:   false,
});

// All student routes require auth + student role
router.use(authMiddleware);
router.use(roleMiddleware("student"));

router.get("/profile", getProfile);
router.put("/profile", updateProfile);

router.get("/quiz",   getQuizQuestions);
router.post("/submit", submitLimiter, submitQuiz);

router.get("/history", getExamHistory);

// Activity / proctoring
router.post("/log-violation", logLimiter, logViolation);

// My permissions
router.get("/my-permissions", getMyPermissions);

module.exports = router;
