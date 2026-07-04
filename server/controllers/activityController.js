const ActivityLog = require("../models/ActivityLog");
const { notifyAllAdmins } = require("./notificationController");

// POST /api/activity/log-violation
// Called by Quiz.jsx whenever a violation occurs
const logViolation = async (req, res) => {
  try {
    const { examSessionId, violationType, detail } = req.body;
    const userId = req.user._id;

    if (!examSessionId || !violationType) {
      return res.status(400).json({ message: "examSessionId and violationType are required" });
    }

    // Find existing session log or create new one
    let log = await ActivityLog.findOne({ userId, examSessionId });

    if (!log) {
      log = new ActivityLog({ userId, examSessionId });
    }

    // Add the violation entry
    log.violations.push({ type: violationType, detail: detail || "" });

    // Update summary counters
    log.totalViolations += 1;
    switch (violationType) {
      case "tab_switch":        log.tabSwitchCount      += 1; break;
      case "fullscreen_exit":   log.fullscreenExitCount += 1; break;
      case "network_drop":      log.networkDropCount    += 1; break;
      case "copy_attempt":      log.copyAttemptCount    += 1; break;
      case "right_click":       log.rightClickCount     += 1; break;
      case "keyboard_shortcut": log.shortcutCount       += 1; break;
      default: break;
    }

    // Mark exam start/end
    if (violationType === "exam_start") log.examStartedAt = new Date();
    if (violationType === "exam_submit") log.examEndedAt  = new Date();

    await log.save();

    // ── Notify admins only on high/critical risk level transitions ─────────────
    if ((log.riskLevel === "high" || log.riskLevel === "critical") && violationType !== "exam_start") {
      const populated = await require("../models/User").findById(userId).select("name username");
      const riskEmoji = log.riskLevel === "critical" ? "🚨" : "⚠️";
      await notifyAllAdmins({
        type:    "violation_alert",
        title:   `${riskEmoji} ${log.riskLevel.charAt(0).toUpperCase() + log.riskLevel.slice(1)} Risk Detected`,
        message: `${populated?.name || populated?.username || "A student"} has ${log.totalViolations} violation(s) — ${violationType.replace(/_/g, " ")}.`,
        link:    "/admin/activity",
        refId:   log._id,
        refModel:"ActivityLog",
      });
    }

    res.status(200).json({ message: "Violation logged", riskLevel: log.riskLevel });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/activity-logs
// Admin — get all students' activity logs with student info
const getAllActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate("userId", "name username email")
      .sort({ createdAt: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/activity-logs/:userId
// Admin — get activity logs for a specific student
const getStudentActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find({ userId: req.params.userId })
      .populate("userId", "name username email")
      .sort({ createdAt: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/activity-logs/stats/summary
// Admin — dashboard summary stats for activity monitoring
const getActivitySummary = async (req, res) => {
  try {
    const total    = await ActivityLog.countDocuments();
    const critical = await ActivityLog.countDocuments({ riskLevel: "critical" });
    const high     = await ActivityLog.countDocuments({ riskLevel: "high" });
    const medium   = await ActivityLog.countDocuments({ riskLevel: "medium" });
    const low      = await ActivityLog.countDocuments({ riskLevel: "low" });

    const totalViolationsAgg = await ActivityLog.aggregate([
      { $group: { _id: null, sum: { $sum: "$totalViolations" } } },
    ]);
    const totalViolations = totalViolationsAgg[0]?.sum || 0;

    // Top violation types
    const violationTypeAgg = await ActivityLog.aggregate([
      { $unwind: "$violations" },
      { $group: { _id: "$violations.type", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      totalSessions: total,
      riskBreakdown: { critical, high, medium, low },
      totalViolations,
      violationTypeBreakdown: violationTypeAgg,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/activity-logs/:id
const deleteActivityLog = async (req, res) => {
  try {
    const deleted = await ActivityLog.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Log not found" });
    res.status(200).json({ message: "Log deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  logViolation,
  getAllActivityLogs,
  getStudentActivityLogs,
  getActivitySummary,
  deleteActivityLog,
};
