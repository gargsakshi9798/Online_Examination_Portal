import { useContext, useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { logoutUser } from "../../services/authService";
import StudentSidebar from "../student/StudentSidebar";
import PageTransition from "../ui/PageTransition";
import {
  getMyNotifications,
  markOneRead,
  markAllRead as apiMarkAllRead,
  clearAllNotifications,
} from "../../services/notificationService";

/* ── Notification type → icon + color ───────────────────────────────────────── */
const typeConfig = {
  exam_result:     { icon: "🎓", color: "bg-indigo-100 text-indigo-600" },
  welcome:         { icon: "👋", color: "bg-emerald-100 text-emerald-600" },
  profile_updated: { icon: "✏️", color: "bg-slate-100 dark:bg-slate-800 dark:bg-slate-800 text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600" },
};
const getTypeConfig = (type) =>
  typeConfig[type] || { icon: "🔔", color: "bg-blue-100 text-blue-600" };

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

function StudentLayout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showNotif,    setShowNotif]    = useState(false);
  const [showProfile,  setShowProfile]  = useState(false);
  const [notifs,       setNotifs]       = useState([]);
  const [unreadCount,  setUnreadCount]  = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);

  const notifRef   = useRef(null);
  const profileRef = useRef(null);
  const pollRef    = useRef(null);

  /* ── Fetch real notifications ──────────────────────────────────────────────── */
  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getMyNotifications(20);
      setNotifs(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // silently fail
    }
  }, []);

  // Initial + poll every 30 s
  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    pollRef.current = setInterval(fetchNotifications, 30000);
    return () => clearInterval(pollRef.current);
  }, [user, fetchNotifications]);

  // Re-fetch when panel opens
  useEffect(() => {
    if (showNotif) {
      setNotifLoading(true);
      fetchNotifications().finally(() => setNotifLoading(false));
    }
  }, [showNotif, fetchNotifications]);

  /* ── Outside click ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current   && !notifRef.current.contains(e.target))   setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Handlers ──────────────────────────────────────────────────────────────── */
  const handleNotifClick = async (notif) => {
    if (!notif.read) {
      await markOneRead(notif._id);
      setNotifs((prev) => prev.map((n) => n._id === notif._id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    if (notif.link) { setShowNotif(false); navigate(notif.link); }
  };

  const handleMarkAllRead = async () => {
    await apiMarkAllRead();
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleClearAll = async () => {
    await clearAllNotifications();
    setNotifs([]);
    setUnreadCount(0);
  };

  const handleLogout = () => { logoutUser(); logout(); navigate("/"); };

  // Theme toggle
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : (user?.username?.[0] || "S").toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "var(--bg-page)" }}>
      <StudentSidebar />

      <div className="flex flex-col flex-1 overflow-hidden">

        {/* ── Top Header Bar ────────────────────────────────────────────────── */}
        <header className="app-header px-6 py-3 flex items-center justify-between shrink-0 z-30">

          {/* Left */}
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="WisdomQuantums" className="w-8 h-8 object-contain drop-shadow-sm" />
            <div>
              <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100">Online Examination Portal</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">WisdomQuantums Solution</p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">

            {/* ── Theme Toggle ───────────────────────────────────────────────── */}
            <button
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isDark ? "bg-slate-700 text-amber-400 hover:bg-slate-600" : "bg-gray-100 text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:bg-gray-200"
              }`}
            >
              {isDark ? (
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
              ) : (
                <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* ── Notification Bell ─────────────────────────────────────────── */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setShowNotif(!showNotif); setShowProfile(false); }}
                className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-2 w-[320px] rounded-2xl shadow-xl overflow-hidden z-50"
                  style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                  {/* Panel header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100">Notifications</p>
                      {unreadCount > 0 && (
                        <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} className="text-xs text-indigo-600 font-semibold hover:underline transition">
                          Mark all read
                        </button>
                      )}
                      {notifs.length > 0 && (
                        <button onClick={handleClearAll} className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-red-500 transition">
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>

                  {/* List */}
                  <div className="divide-y divide-slate-50 max-h-[300px] overflow-y-auto">
                    {notifLoading && notifs.length === 0 ? (
                      <div className="flex items-center justify-center py-10">
                        <svg className="w-5 h-5 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                      </div>
                    ) : notifs.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <span className="text-3xl">🔔</span>
                        <p className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">No notifications yet</p>
                        <p className="text-xs text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600">Complete an exam to get started</p>
                      </div>
                    ) : (
                      notifs.map((n) => {
                        const { icon, color } = getTypeConfig(n.type);
                        return (
                          <div
                            key={n._id}
                            onClick={() => handleNotifClick(n)}
                            className={`flex gap-3 px-4 py-3 cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 dark:hover:bg-slate-700 ${!n.read ? "bg-indigo-50/40" : ""}`}
                          >
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${color}`}>
                              {icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-semibold truncate ${!n.read ? "text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100" : "text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600"}`}>
                                {n.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5 leading-snug line-clamp-2">{n.message}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-1">{timeAgo(n.createdAt)}</p>
                            </div>
                            {!n.read && <span className="w-2 h-2 bg-indigo-500 rounded-full mt-1.5 shrink-0" />}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {notifs.length > 0 && (
                    <div className="border-t border-slate-100 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 px-4 py-2.5 text-center">
                      <span className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{notifs.length} notification{notifs.length !== 1 ? "s" : ""} total</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Profile Avatar + Dropdown ──────────────────────────────────── */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition"
              >
                <div className="w-8 h-8 rounded-xl overflow-hidden shadow border border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 shrink-0">
                  {user?.profilePhoto ? (
                    <img src={user.profilePhoto} alt="profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      {initials}
                    </div>
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 leading-tight">{user?.name || user?.username}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-tight">{user?.course || "Student"}</p>
                </div>
                <svg className={`w-3.5 h-3.5 text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 transition-transform ${showProfile ? "rotate-180" : ""}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl shadow-xl overflow-hidden z-50"
                  style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 bg-slate-50 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700">
                      {user?.profilePhoto ? (
                        <img src={user.profilePhoto} alt="profile" className="w-full h-full object-cover"/>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                          {initials}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 truncate">{user?.name || user?.username}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 truncate">{user?.email || "Student Account"}</p>
                    </div>
                  </div>
                  <ul className="py-1">
                    <li>
                      <button
                        onClick={() => { navigate("/student/profile"); setShowProfile(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition"
                      >
                        <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Profile
                      </button>
                    </li>
                    <li className="border-t border-slate-100 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 mt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* ── Page Content ──────────────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto p-6" style={{ backgroundColor: "var(--bg-page)" }}>
          <PageTransition>
            {children}
          </PageTransition>
        </main>

        {/* ── Footer ────────────────────────────────────────────────────────── */}
        <footer className="px-6 py-2.5 flex items-center justify-center gap-2 text-xs shrink-0"
          style={{ backgroundColor: "var(--bg-surface)", borderTop: "1px solid var(--border)", color: "var(--text-muted)" }}>
          <img src="/logo.png" alt="WisdomQuantums" className="w-4 h-4 object-contain opacity-60" />
          © 2026 WisdomQuantums Solution · All rights reserved
        </footer>
      </div>
    </div>
  );
}

export default StudentLayout;