const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    examSessionId: {
      type: String,
      required: true, // unique per exam attempt (UUID generated on client)
    },
    violations: [
      {
        type: {
          type: String,
          enum: [
            "tab_switch",
            "fullscreen_exit",
            "network_drop",
            "copy_attempt",
            "right_click",
            "keyboard_shortcut",
            "multiple_faces",
            "no_face",
            "face_away",
            "exam_start",
            "exam_submit",
          ],
          required: true,
        },
        timestamp: { type: Date, default: Date.now },
        detail: { type: String, default: "" },
      },
    ],
    // Summary counts for quick querying
    tabSwitchCount:      { type: Number, default: 0 },
    fullscreenExitCount: { type: Number, default: 0 },
    networkDropCount:    { type: Number, default: 0 },
    copyAttemptCount:    { type: Number, default: 0 },
    rightClickCount:     { type: Number, default: 0 },
    shortcutCount:       { type: Number, default: 0 },
    totalViolations:     { type: Number, default: 0 },

    riskLevel: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low",
    },

    examStartedAt: { type: Date },
    examEndedAt:   { type: Date },
  },
  { timestamps: true }
);

// Auto-calculate risk level before saving
activityLogSchema.pre("save", function (next) {
  const total = this.totalViolations;
  if (total === 0)      this.riskLevel = "low";
  else if (total <= 2)  this.riskLevel = "medium";
  else if (total <= 5)  this.riskLevel = "high";
  else                  this.riskLevel = "critical";
  next();
});

module.exports = mongoose.model("ActivityLog", activityLogSchema);
