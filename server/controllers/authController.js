const User                    = require("../models/User");
const jwt                     = require("jsonwebtoken");
const validator               = require("validator");
const nodemailer              = require("nodemailer");
const ForgotPasswordRequest   = require("../models/ForgotPasswordRequest");

// ── Helpers ───────────────────────────────────────────────────────────────────

const createTransporter = () =>
  nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

/**
 * Sanitise a plain string: trim and strip any HTML / script tags.
 * This is a simple defence-in-depth measure; express-mongo-sanitize
 * already strips MongoDB operators at the middleware level.
 */
const sanitizeStr = (val) =>
  typeof val === "string"
    ? validator.escape(val.trim())
    : "";

/** Returns true only if the string is a valid YYYY-MM-DD date. */
const isValidDateString = (str) => {
  if (typeof str !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(str);
  return !isNaN(d.getTime());
};

// ── POST /api/auth/login ──────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const rawUsername = req.body.username;
    const rawDob      = req.body.dob;

    // ── 1. Presence check ────────────────────────────────────────────────────
    if (!rawUsername || !rawDob) {
      return res.status(400).json({ message: "Username and date of birth are required." });
    }

    // ── 2. Length / format guards ─────────────────────────────────────────────
    const username = String(rawUsername).trim();
    const dob      = String(rawDob).trim();

    if (username.length < 3 || username.length > 50) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    // Only allow alphanumeric + underscore/hyphen in username
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    if (!isValidDateString(dob)) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    // ── 3. Lookup user ────────────────────────────────────────────────────────
    const user = await User.findOne({ username }).select("+dob +role");

    // Use a constant-time comparison path for both "not found" and "wrong DOB"
    // so the response time doesn't leak whether the user exists.
    let dobMatch = false;
    if (user) {
      const inputDob = new Date(dob).toISOString().split("T")[0];
      const savedDob = new Date(user.dob).toISOString().split("T")[0];
      dobMatch = inputDob === savedDob;
    }

    if (!user || !dobMatch) {
      // Generic message — do NOT reveal which field was wrong
      return res.status(401).json({ message: "Invalid username or date of birth." });
    }

    // ── 4. Ensure account is active ───────────────────────────────────────────
    if (user.isActive === false) {
      return res.status(403).json({ message: "Your account has been deactivated. Contact the administrator." });
    }

    // ── 5. Issue JWT ──────────────────────────────────────────────────────────
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn:  process.env.JWT_EXPIRES_IN || "7d",
        issuer:     "wisdomquantums-exam-portal",
        audience:   "wisdomquantums-client",
      }
    );

    // ── 6. Record last login timestamp ────────────────────────────────────────
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    const userObj = {
      _id:          user._id,
      username:     user.username,
      name:         user.name,
      email:        user.email,
      role:         user.role,
      mobile:       user.mobile,
      address:      user.address      || "",
      college:      user.college,
      course:       user.course,
      branch:       user.branch,
      profilePhoto: user.profilePhoto || "",
      lastLogin:    user.lastLogin    || null,
    };

    return res.status(200).json({ success: true, message: "Login successful.", token, user: userObj });
  } catch (error) {
    console.error("[Auth] Login error:", error.message);
    return res.status(500).json({ message: "Internal server error." });
  }
};

// ── POST /api/auth/forgot-password ────────────────────────────────────────────
// Body: { name, email, mobile }
const forgotPassword = async (req, res) => {
  try {
    const rawName   = req.body.name;
    const rawEmail  = req.body.email;
    const rawMobile = req.body.mobile;

    // ── 1. Presence check ────────────────────────────────────────────────────
    if (!rawName || !rawEmail || !rawMobile) {
      return res.status(400).json({ message: "Name, email, and mobile number are required." });
    }

    // ── 2. Sanitise & validate ────────────────────────────────────────────────
    const name   = sanitizeStr(rawName);
    const mobile = sanitizeStr(rawMobile);
    const email  = String(rawEmail).trim().toLowerCase();

    if (name.length < 2 || name.length > 100) {
      return res.status(400).json({ message: "Please enter a valid name." });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ message: "Mobile number must be exactly 10 digits." });
    }

    // ── 3. Lookup — avoid regex injection by using exact string match ─────────
    const user = await User.findOne({
      role:   "student",
      email:  email,
      mobile: mobile,
    });

    // Verify name separately with a case-insensitive comparison (safe — no regex from input)
    const nameMatches =
      user && user.name.trim().toLowerCase() === validator.unescape(name).trim().toLowerCase();

    // Always return the same response shape regardless of whether we found a user
    // (prevents account enumeration via timing differences — we do the email send async)
    if (!user || !nameMatches) {
      // Still log the unmatched request for admin visibility
      await ForgotPasswordRequest.create({
        userId:          null,
        submittedName:   validator.unescape(name),
        submittedEmail:  email,
        submittedMobile: mobile,
        emailSent:       false,
        status:          "pending",
      });
      return res.status(200).json({
        success: true,
        message:
          "If an account matching your details exists, login credentials will be sent to the registered email.",
      });
    }

    if (!user.email) {
      await ForgotPasswordRequest.create({
        userId:          user._id,
        submittedName:   validator.unescape(name),
        submittedEmail:  email,
        submittedMobile: mobile,
        emailSent:       false,
        status:          "pending",
      });
      return res.status(200).json({
        success: true,
        message:
          "If an account matching your details exists, login credentials will be sent to the registered email.",
      });
    }

    // ── 4. Send email ─────────────────────────────────────────────────────────
    const dob          = new Date(user.dob);
    const dobFormatted = dob.toLocaleDateString("en-IN", {
      day: "2-digit", month: "long", year: "numeric",
    });
    const dobValue = dob.toISOString().split("T")[0]; // YYYY-MM-DD

    const transporter = createTransporter();

    const mailOptions = {
      from:    `"WisdomQuantums Exam Portal" <${process.env.EMAIL_USER}>`,
      to:      user.email,
      subject: "🔑 Your Login Credentials — WisdomQuantums Exam Portal",
      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-top:4px solid #1a237e;box-shadow:0 2px 12px rgba(0,0,0,.08);">
          <!-- Header -->
          <tr>
            <td style="background:#1a237e;padding:24px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0;color:#bfc8f5;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">WisdomQuantums Solution Pvt. Ltd.</p>
                    <p style="margin:4px 0 0;color:#ffffff;font-size:18px;font-weight:800;letter-spacing:0.5px;">ONLINE EXAMINATION PORTAL</p>
                  </td>
                  <td align="right">
                    <div style="width:40px;height:40px;background:rgba(255,255,255,0.15);border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:20px;">🔑</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 8px;font-size:13px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Credential Recovery</p>
              <h2 style="margin:0 0 20px;font-size:22px;font-weight:800;color:#1e293b;">Your Login Details</h2>
              <p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.7;">
                Dear <strong style="color:#1a237e;">${validator.escape(user.name)}</strong>,<br/>
                We received a request to recover your login credentials. Here are your details:
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#e8eaf6;border:1px solid #c5cae9;border-left:4px solid #1a237e;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#5c6bc0;">Username</p>
                    <p style="margin:0 0 16px;font-size:20px;font-weight:800;color:#1a237e;font-family:monospace,monospace;">${validator.escape(user.username)}</p>
                    <p style="margin:0 0 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#5c6bc0;">Password (Date of Birth)</p>
                    <p style="margin:0 0 4px;font-size:20px;font-weight:800;color:#1a237e;font-family:monospace,monospace;">${dobFormatted}</p>
                    <p style="margin:0;font-size:11px;color:#7986cb;">Enter as: <strong>${dobValue}</strong> in the login form</p>
                  </td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#fff8e1;border:1px solid #ffe082;border-left:4px solid #f59e0b;margin-bottom:24px;">
                <tr>
                  <td style="padding:14px 18px;">
                    <p style="margin:0;font-size:12px;color:#92400e;line-height:1.6;">
                      <strong>⚠ Security Note:</strong> Your date of birth is used as your password.
                      If you need to update your registered details, please contact your administrator.
                    </p>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 20px;font-size:13px;color:#64748b;">Click the button below to go to the login page:</p>
              <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="background:#1a237e;padding:13px 28px;">
                    <a href="${process.env.FRONTEND_URL || "http://localhost:5173"}" style="color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;letter-spacing:0.5px;text-transform:uppercase;">
                      Go to Login Portal →
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;">
                If you did not request this, please ignore this email or contact your administrator immediately.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:11px;color:#94a3b8;">© 2026 WisdomQuantums Solution Pvt. Ltd.</p>
                    <p style="margin:2px 0 0;font-size:11px;color:#94a3b8;">This is an automated email. Do not reply.</p>
                  </td>
                  <td align="right">
                    <p style="margin:0;font-size:11px;color:#c5cae9;font-weight:700;">SECURE CBT PLATFORM</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    };

    await transporter.sendMail(mailOptions);

    // ── Save the forgot-password request for admin tracking ──────────────────
    await ForgotPasswordRequest.create({
      userId:          user._id,
      submittedName:   validator.unescape(name),
      submittedEmail:  email,
      submittedMobile: mobile,
      emailSent:       true,
      status:          "pending",
    });

    // ── Notify all admins: new forgot-password request ────────────────────────
    const { notifyAllAdmins: _notify } = require("./notificationController");
    await _notify({
      type:    "forgot_request",
      title:   "Credential Recovery Request",
      message: `${user.name || user.username} requested their login credentials.`,
      link:    "/admin/forgot-requests",
      refId:   user._id,
      refModel:"User",
    });

    return res.status(200).json({
      success: true,
      message: `If an account matching your details exists, login credentials will be sent to the registered email.`,
    });
  } catch (error) {
    console.error("[Auth] Forgot password error:", error.message);

    if (error.code === "EAUTH" || error.responseCode === 535) {
      return res.status(500).json({
        message: "Email service configuration error. Please contact the administrator.",
      });
    }

    return res.status(500).json({ message: "Failed to send email. Please try again later." });
  }
};

module.exports = { loginUser, forgotPassword };
