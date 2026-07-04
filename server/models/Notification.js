const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // Who this notification belongs to
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Role-based so we can also broadcast to all admins
    role: {
      type: String,
      enum: ["admin", "student"],
      required: true,
    },

    // Category — used for icon/color in UI
    type: {
      type: String,
      enum: [
        // Admin
        "new_student",        // new student registered
        "exam_submitted",     // student submitted exam
        "violation_alert",    // high/critical proctoring risk
        "forgot_request",     // new forgot-password request
        // Student
        "exam_result",        // their exam was graded
        "welcome",            // first login welcome
        "profile_updated",    // admin updated their profile
      ],
      required: true,
    },

    title:   { type: String, required: true },
    message: { type: String, required: true },

    // Optional link target (e.g. "/admin/results")
    link: { type: String, default: "" },

    read: { type: Boolean, default: false, index: true },

    // Optional: reference to source document
    refId:    { type: mongoose.Schema.Types.ObjectId, default: null },
    refModel: { type: String, default: "" },
  },
  { timestamps: true }
);

// Automatically delete notifications older than 30 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model("Notification", notificationSchema);
