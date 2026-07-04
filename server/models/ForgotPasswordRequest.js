const mongoose = require("mongoose");

const forgotPasswordRequestSchema = new mongoose.Schema(
  {
    // Student who made the request (null if not found — still log it)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    // Form data submitted by student
    submittedName:   { type: String, default: "" },
    submittedEmail:  { type: String, default: "" },
    submittedMobile: { type: String, default: "" },

    // Was a matching account found and email sent?
    emailSent: { type: Boolean, default: false },

    // Admin action
    status: {
      type: String,
      enum: ["pending", "resolved", "rejected"],
      default: "pending",
    },
    adminNote: { type: String, default: "" },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ForgotPasswordRequest", forgotPasswordRequestSchema);
