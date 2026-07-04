const express        = require("express");
const rateLimit      = require("express-rate-limit");
const router         = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyNotifications,
  markRead,
  deleteNotification,
  clearAllNotifications,
} = require("../controllers/notificationController");

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(authMiddleware);
router.use(limiter);

router.get("/",              getMyNotifications);
router.patch("/mark-read",   markRead);
router.delete("/clear",      clearAllNotifications);
router.delete("/:id",        deleteNotification);

module.exports = router;
