import axios from "axios";

const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/notifications`;

// Fetch my notifications (token auto-attached by AuthContext interceptor)
export const getMyNotifications = async (limit = 20) => {
  const res = await axios.get(`${API}?limit=${limit}`);
  return res.data; // { notifications, unreadCount }
};

// Mark one notification as read
export const markOneRead = async (id) => {
  await axios.patch(`${API}/mark-read`, { id });
};

// Mark ALL as read
export const markAllRead = async () => {
  await axios.patch(`${API}/mark-read`, { all: true });
};

// Delete one notification
export const deleteNotification = async (id) => {
  await axios.delete(`${API}/${id}`);
};

// Clear all notifications
export const clearAllNotifications = async () => {
  await axios.delete(`${API}/clear`);
};
