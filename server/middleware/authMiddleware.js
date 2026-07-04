const jwt = require("jsonwebtoken");

/**
 * Authentication middleware.
 * - Requires a valid Bearer JWT in the Authorization header.
 * - Validates issuer + audience to reject tokens minted by other systems.
 * - Returns distinct, safe status codes for expired vs. invalid tokens.
 */
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return res.status(401).json({ message: "Access denied. Token is empty." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer:   "wisdomquantums-exam-portal",
      audience: "wisdomquantums-client",
    });

    // Attach only safe fields — never the whole decoded payload if it grows
    req.user = {
      id:   decoded.id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please log in again." });
    }
    if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
      return res.status(401).json({ message: "Invalid token. Please log in again." });
    }
    return res.status(401).json({ message: "Authentication failed." });
  }
};

module.exports = authMiddleware;
