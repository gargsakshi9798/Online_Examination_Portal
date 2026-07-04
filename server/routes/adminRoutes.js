const express        = require("express");
const rateLimit      = require("express-rate-limit");
const router         = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const {
  validate,
  studentCreateRules,
  studentUpdateRules,
  questionRules,
  changePasswordRules,
} = require("../middleware/validateMiddleware");

const {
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
  getDashboardStats,
  changeAdminPassword,
  getAdminProfile,
  updateAdminProfile,
  getAllForgotRequests,
  updateForgotRequestStatus,
  deleteForgotRequest,
} = require("../controllers/adminController");

const {
  getRolesAndPermissions,
  checkPermission,
  getMyPermissions,
} = require("../controllers/roleController");

const {
  getAllActivityLogs,
  getStudentActivityLogs,
  getActivitySummary,
  deleteActivityLog,
} = require("../controllers/activityController");

// ── Admin write-action rate limiter (extra protection on mutating ops) ────────
const writeLimiter = rateLimit({
  windowMs:        5 * 60 * 1000,  // 5 minutes
  max:             60,
  message:         { message: "Too many requests. Please slow down." },
  standardHeaders: true,
  legacyHeaders:   false,
});

// All admin routes require auth + admin role
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

router.get("/dashboard-stats", getDashboardStats);

// Admin Profile
router.get("/profile", getAdminProfile);
router.put("/profile", updateAdminProfile);

// Change admin password (DOB)
router.put("/change-password", writeLimiter, validate(changePasswordRules), changeAdminPassword);

// Forgot Password Requests
router.get("/forgot-requests",        getAllForgotRequests);
router.put("/forgot-requests/:id",    writeLimiter, updateForgotRequestStatus);
router.delete("/forgot-requests/:id", writeLimiter, deleteForgotRequest);

// Students
router.get("/students",                      getAllStudents);
router.post("/students",                     writeLimiter, validate(studentCreateRules), addStudent);
// ── specific sub-paths MUST come before bare /:id ──
router.get("/students/:id/results",          getStudentExamHistory);
router.patch("/students/:id/toggle-status",  writeLimiter, toggleStudentStatus);
// ── bare /:id routes last ──
router.get("/students/:id",                  getStudentById);
router.put("/students/:id",                  writeLimiter, validate(studentUpdateRules), updateStudent);
router.delete("/students/:id",               writeLimiter, deleteStudent);

// Questions — bulk-upload MUST come before /:id routes
router.get("/questions",              getAllQuestions);
router.post("/questions",             writeLimiter, validate(questionRules), addQuestion);
router.post("/questions/bulk-upload", writeLimiter, bulkUploadQuestions);
router.put("/questions/:id",          writeLimiter, validate(questionRules), updateQuestion);
router.delete("/questions/:id",       writeLimiter, deleteQuestion);

router.get("/results", getAllResults);

// Role & Permissions
router.get("/roles",                getRolesAndPermissions);
router.post("/roles/check",         checkPermission);
router.get("/roles/my-permissions", getMyPermissions);

// Activity Monitoring (Proctoring)
router.get("/activity-logs",               getAllActivityLogs);
router.get("/activity-logs/stats/summary", getActivitySummary);
router.get("/activity-logs/:userId",       getStudentActivityLogs);
router.delete("/activity-logs/:id",        writeLimiter, deleteActivityLog);

module.exports = router;
