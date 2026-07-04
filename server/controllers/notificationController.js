const Notification = require("../models/Notification");
const User         = require("../models/User");

// ── Helper: create a notification ─────────────────────────────────────────────
const createNotification = async ({ userId, role, type, title, message, link = "", refId = null, refModel = "" }) => {
  try {
    await Notification.create({ userId, role, type, title, message, link, refId, refModel });
  } catch (err) {
    // Never crash the calling request — just log
    console.error("[Notification] Failed to create:", err.message);
  }
};

// ── Helper: broadcast to ALL admins ──────────────────────────────────────────
const notifyAllAdmins = async ({ type, title, message, link = "", refId = null, refModel = "" }) => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id");
    const docs = admins.map((a) => ({
      userId: a._id,
      role: "admin",
      type,
      title,
      message,
      link,
      refId,
      refModel,
    }));
    if (docs.length > 0) await Notification.insertMany(docs);
  } catch (err) {
    console.error("[Notification] Failed to broadcast to admins:", err.message);
  }
};

// ── GET /api/notifications — fetch my notifications ───────────────────────────
const getMyNotifications = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);

    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const unreadCount = await Notification.countDocuments({ userId: req.user.id, read: false });

    res.status(200).json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PATCH /api/notifications/mark-read — mark one or all as read ──────────────
// Body: { id }  → marks one
// Body: { all: true } → marks all for this user
const markRead = async (req, res) => {
  try {
    const { id, all } = req.body;

    if (all) {
      await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    } else if (id) {
      await Notification.findOneAndUpdate({ _id: id, userId: req.user.id }, { read: true });
    } else {
      return res.status(400).json({ message: "Provide id or all: true" });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DELETE /api/notifications/:id — delete one notification ──────────────────
const deleteNotification = async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DELETE /api/notifications — clear all my notifications ───────────────────
const clearAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({ userId: req.user.id });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createNotification,
  notifyAllAdmins,
  getMyNotifications,
  markRead,
  deleteNotification,
  clearAllNotifications,
};
