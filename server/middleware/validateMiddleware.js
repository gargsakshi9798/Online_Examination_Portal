const validator = require("validator");

/**
 * Tiny, chainable field-validator builder.
 *
 * Usage:
 *   router.post("/students", authMiddleware, roleMiddleware("admin"),
 *     validate(studentCreateRules), addStudent);
 */

// ── Generic runner ────────────────────────────────────────────────────────────
const validate = (rules) => (req, res, next) => {
  const errors = [];

  for (const [field, checks] of Object.entries(rules)) {
    const raw   = req.body[field];
    const value = typeof raw === "string" ? raw.trim() : raw;

    for (const check of checks) {
      const err = check(value, field);
      if (err) { errors.push(err); break; }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: errors[0] }); // return first error only
  }

  next();
};

// ── Re-usable check helpers ───────────────────────────────────────────────────
const required = (val, field) =>
  !val && val !== 0 ? `${field} is required.` : null;

const maxLen = (n) => (val, field) =>
  typeof val === "string" && val.length > n ? `${field} must be at most ${n} characters.` : null;

const minLen = (n) => (val, field) =>
  typeof val === "string" && val.length < n ? `${field} must be at least ${n} characters.` : null;

const isEmail = (val, field) =>
  val && !validator.isEmail(String(val)) ? `${field} must be a valid email address.` : null;

const isMobile = (val, field) =>
  val && !/^\d{10}$/.test(String(val)) ? `${field} must be a 10-digit mobile number.` : null;

const isDateStr = (val, field) => {
  if (!val) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(val))) return `${field} must be in YYYY-MM-DD format.`;
  if (isNaN(new Date(val).getTime())) return `${field} is not a valid date.`;
  return null;
};

const noScript = (val, field) =>
  typeof val === "string" && /<script[\s\S]*?>/i.test(val)
    ? `${field} contains invalid content.`
    : null;

const alphaNumDash = (val, field) =>
  val && !/^[a-zA-Z0-9_.-]+$/.test(String(val))
    ? `${field} may only contain letters, numbers, dots, hyphens and underscores.`
    : null;

// ── Domain-specific rule sets ─────────────────────────────────────────────────

const studentCreateRules = {
  username: [required, minLen(3), maxLen(50), alphaNumDash],
  name:     [required, minLen(2), maxLen(100), noScript],
  dob:      [required, isDateStr],
  email:    [isEmail, maxLen(150)],
  mobile:   [isMobile],
};

const studentUpdateRules = {
  name:   [minLen(2), maxLen(100), noScript],
  email:  [isEmail, maxLen(150)],
  mobile: [isMobile],
  dob:    [isDateStr],
};

const questionRules = {
  question: [required, minLen(5), maxLen(1000), noScript],
};

const changePasswordRules = {
  currentDob: [required, isDateStr],
  newDob:     [required, isDateStr],
};

module.exports = {
  validate,
  studentCreateRules,
  studentUpdateRules,
  questionRules,
  changePasswordRules,
};
