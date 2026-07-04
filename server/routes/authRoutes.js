const express   = require("express");
const rateLimit = require("express-rate-limit");
const router    = express.Router();
const { loginUser, forgotPassword } = require("../controllers/authController");

// ── Rate limiters ─────────────────────────────────────────────────────────────

// Login: max 10 attempts per 15 min per IP
const loginLimiter = rateLimit({
  windowMs:        15 * 60 * 1000, // 15 minutes
  max:             10,
  message:         { message: "Too many login attempts. Please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders:   false,
  skipSuccessfulRequests: true, // only count failed attempts
});

// Forgot password: max 5 requests per 30 min per IP
const forgotLimiter = rateLimit({
  windowMs:        30 * 60 * 1000, // 30 minutes
  max:             5,
  message:         { message: "Too many recovery requests. Please try again after 30 minutes." },
  standardHeaders: true,
  legacyHeaders:   false,
});

router.post("/login",           loginLimiter,  loginUser);
router.post("/forgot-password", forgotLimiter, forgotPassword);

module.exports = router;
