const roleMiddleware = (requiredRole) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Unauthorized access",
        });
      }

      if (req.user.role !== requiredRole) {
        return res.status(403).json({
          message: "Access forbidden",
        });
      }

      next();
    } catch (error) {
      res.status(500).json({
        message: error.message,
      });
    }
  };
};

module.exports = roleMiddleware;
