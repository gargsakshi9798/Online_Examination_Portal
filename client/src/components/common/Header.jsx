import { useContext, useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { logoutUser } from "../../services/authService";
import {
  getMyNotifications,
  markOneRead,
  markAllRead as apiMarkAllRead,
  clearAllNotifications,
} from "../../services/notificationService";

/* ── Route metadata ──────────────────────────────────────────────────────────── */
const routeMeta = {
  "/admin/dashboard":           { title: "Dashboard",           crumbs: ["Admin", "Dashboard"] },
  "/admin/analytics":           { title: "Analytics",           crumbs: ["Admin", "Analytics"] },
  "/admin/students":            { title: "Manage Students",     crumbs: ["Admin", "Management", "Students"] },
  "/admin/questions":           { title: "Manage Questions",    crumbs: ["Admin", "Management", "Questions"] },
  "/admin/results":             { title: "Results",             crumbs: ["Admin", "Management", "Results"] },
  "/admin/activity":            { title: "Activity Logs",       crumbs: ["Admin", "Proctoring", "Activity Logs"] },
  "/admin/camera-monitor":      { title: "Camera Monitor",      crumbs: ["Admin", "Proctoring", "Camera Monitor"] },
  "/admin/roles":               { title: "Roles & Permissions", crumbs: ["Admin", "System", "Roles & Permissions"] },
  "/admin/settings":            { title: "Settings",            crumbs: ["Admin", "System", "Settings"] },
  "/admin/profile":             { title: "My Profile",          crumbs: ["Admin", "Account", "My Profile"] },
  "/admin/change-password":     { title: "Change Password",     crumbs: ["Admin", "Account", "Change Password"] },
  "/admin/forgot-requests":     { title: "Credential Requests", crumbs: ["Admin", "Account", "Credential Requests"] },
  "/student/dashboard":         { title: "Dashboard",           crumbs: ["Student", "Dashboard"] },
  "/student/profile":           { title: "My Profile",          crumbs: ["Student", "Profile"] },
  "/student/exam-instructions": { title: "Instructions",        crumbs: ["Student", "Exam", "Instructions"] },
  "/student/browser-check":     { title: "Browser Check",       crumbs: ["Student", "Exam", "Browser Check"] },
  "/student/quiz":              { title: "Take Exam",           crumbs: ["Student", "Exam", "Quiz"] },
  "/student/result":            { title: "Result",              crumbs: ["Student", "Exam", "Result"] },
  "/student/history":           { title: "Exam History",        crumbs: ["Student", "History"] },
  "/student/score-analyzer":    { title: "Score Analyser",      crumbs: ["Student", "History", "Score Analyser"] },
  "/student/certificate":       { title: "Certificate",         crumbs: ["Student", "Certificate"] },
  "/student/about":             { title: "About",               crumbs: ["Student", "About"] },
};

/* ── Notification type → icon + color ────────────────────────────────────────── */
const typeConfig = {
  new_student:     { icon: "👨‍🎓", color: "bg-blue-100 text-blue-600" },
  exam_submitted:  { icon: "📋", color: "bg-green-100 text-green-600" },
  violation_alert: { icon: "🚨", color: "bg-red-100 text-red-600" },
  forgot_request:  { icon: "🔑", color: "bg-amber-100 text-amber-600" },
  exam_result:     { icon: "🎓", color: "bg-indigo-100 text-indigo-600" },
  welcome:         { icon: "👋", color: "bg-emerald-100 text-emerald-600" },
  profile_updated: { icon: "✏️", color: "bg-slate-100 text-slate-600" },
};

const getTypeConfig = (type) => typeConfig[type] || { icon: "🔔", color: "bg-gray-100 text-gray-600" };

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

/* ── Theme toggle button ─────────────────────────────────────────────────── */
function ThemeToggleBtn() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
        isDark ? "bg-slate-700 text-amber-400 hover:bg-slate-600" : "bg-gray-100 text-slate-500 hover:bg-gray-200"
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
  );
}

/* ── Header ──────────────────────────────────────────────────────────────────── */
function Header({ onMenuToggle }) {
  const { user, logout } = useContext(AuthContext);
  const navigate  = useNavigate();
  const location  = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [notifs,      setNotifs]      = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);

  const headerRef  = useRef(null);
  const pollRef    = useRef(null);

  const meta    = routeMeta[location.pathname] || { title: "Portal", crumbs: [] };
  const isAdmin = user?.role === "admin";

  /* ── Fetch notifications ─────────────────────────────────────────────────── */
  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getMyNotifications(20);
      setNotifs(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // silently fail — don't break the UI
    }
  }, []);

  // Initial fetch + poll every 30 seconds
  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    pollRef.current = setInterval(fetchNotifications, 30000);
    return () => clearInterval(pollRef.current);
  }, [user, fetchNotifications]);

  // Refresh when panel opens
  useEffect(() => {
    if (notifOpen) {
      setNotifLoading(true);
      fetchNotifications().finally(() => setNotifLoading(false));
    }
  }, [notifOpen, fetchNotifications]);

  /* ── Outside click ───────────────────────────────────────────────────────── */
  useEffect(() => {
    const handler = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close on route change
  useEffect(() => {
    setProfileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  /* ── Handlers ────────────────────────────────────────────────────────────── */
  const handleLogout = () => { logoutUser(); logout(); navigate("/"); };

  const handleNotifClick = async (notif) => {
    if (!notif.read) {
      await markOneRead(notif._id);
      setNotifs((prev) => prev.map((n) => n._id === notif._id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    if (notif.link) {
      setNotifOpen(false);
      navigate(notif.link);
    }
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

  const initials = (user?.name || user?.username || "U")
    .split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <header
      ref={headerRef}
      className="app-header sticky top-0 z-20 px-6 py-3.5 flex items-center justify-between"
    >
      {/* ── LEFT ─────────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        {onMenuToggle && (
          <button onClick={onMenuToggle} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-400 lg:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="logo" className="w-8 h-8 object-contain hidden lg:block" />
          <div>
            <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400 dark:text-slate-500 mb-0.5">
              {meta.crumbs.map((crumb, i) => (
                <span key={i} className="flex items-center gap-1">
                  {i > 0 && <svg className="w-2.5 h-2.5 text-gray-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>}
                  <span className={i === meta.crumbs.length - 1 ? "text-blue-600 dark:text-blue-400 font-semibold" : ""}>{crumb}</span>
                </span>
              ))}
            </div>
            <h2 className="text-sm font-semibold text-gray-800 dark:text-white leading-tight">{meta.title}</h2>
          </div>
        </div>
      </div>

      {/* ── RIGHT ────────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2">

        {/* Theme toggle */}
        <ThemeToggleBtn />

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
            className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-slate-400 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[340px] rounded-2xl shadow-xl z-50 overflow-hidden"
              style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>Notifications</p>
                  {unreadCount > 0 && (
                    <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button onClick={handleMarkAllRead} className="text-xs text-blue-600 dark:text-blue-400 font-medium hover:underline">
                      Mark all read
                    </button>
                  )}
                  {notifs.length > 0 && (
                    <button onClick={handleClearAll}
                      className="text-xs font-medium transition"
                      style={{ color: "var(--text-muted)" }}
                      onMouseEnter={e => e.target.style.color="#ef4444"}
                      onMouseLeave={e => e.target.style.color="var(--text-muted)"}>
                      Clear all
                    </button>
                  )}
                </div>
              </div>

              {/* Notification list */}
              <div className="max-h-[340px] overflow-y-auto" style={{ borderTop: "none" }}>
                {notifLoading && notifs.length === 0 ? (
                  <div className="flex items-center justify-center py-10">
                    <svg className="w-5 h-5 animate-spin text-blue-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                  </div>
                ) : notifs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2">
                    <span className="text-3xl">🔔</span>
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>No notifications yet</p>
                  </div>
                ) : (
                  notifs.map((n, idx) => {
                    const { icon, color } = getTypeConfig(n.type);
                    return (
                      <div
                        key={n._id}
                        onClick={() => handleNotifClick(n)}
                        style={{
                          borderBottom: "1px solid var(--border)",
                          backgroundColor: !n.read ? "var(--bg-surface-3)" : "var(--bg-surface)",
                          cursor: "pointer",
                          transition: "background-color 0.15s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = "var(--bg-hover)"}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = !n.read ? "var(--bg-surface-3)" : "var(--bg-surface)"}
                        className="flex gap-3 px-4 py-3"
                      >
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${color}`}>
                          {icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate" style={{ color: !n.read ? "var(--text-primary)" : "var(--text-secondary)" }}>
                            {n.title}
                          </p>
                          <p className="text-[11px] mt-0.5 leading-snug line-clamp-2" style={{ color: "var(--text-secondary)" }}>{n.message}</p>
                          <p className="text-[10px] mt-1" style={{ color: "var(--text-muted)" }}>{timeAgo(n.createdAt)}</p>
                        </div>
                        {!n.read && <span className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 shrink-0" />}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Panel footer */}
              {notifs.length > 0 && (
                <div className="px-4 py-2.5 text-center" style={{ borderTop: "1px solid var(--border)" }}>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{notifs.length} notification{notifs.length !== 1 ? "s" : ""} total</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200 dark:bg-slate-600 mx-1" />

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-sm font-bold text-white shadow overflow-hidden shrink-0">
              {user?.profilePhoto
                ? <img src={user.profilePhoto} alt="avatar" className="w-8 h-8 object-cover" />
                : initials}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 leading-tight">{user?.name || user?.username}</p>
              <p className="text-[10px] text-gray-400 dark:text-slate-400 leading-tight capitalize">{user?.role}</p>
            </div>
            <svg className={`w-3.5 h-3.5 text-gray-400 dark:text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl shadow-xl z-50 overflow-hidden"
              style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
              {/* Identity */}
              <div className="flex items-center gap-3 px-4 py-3.5"
                style={{ borderBottom: "1px solid var(--border)", backgroundColor: "var(--bg-surface-2)" }}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-sm font-bold text-white overflow-hidden shrink-0">
                  {user?.profilePhoto
                    ? <img src={user.profilePhoto} alt="avatar" className="w-10 h-10 object-cover" />
                    : initials}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{user?.name || user?.username}</p>
                  <p className="text-xs text-gray-400 dark:text-slate-400 truncate">{user?.email || (isAdmin ? "Administrator" : "Student")}</p>
                </div>
              </div>

              {/* Links */}
              <div className="py-1">
                <DropdownItem
                  onClick={() => { setProfileOpen(false); navigate(isAdmin ? "/admin/profile" : "/student/profile"); }}
                  icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                  label="My Profile"
                />
                {isAdmin && (
                  <>
                    <DropdownItem
                      onClick={() => { setProfileOpen(false); navigate("/admin/change-password"); }}
                      icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
                      label="Change Password"
                    />
                    <DropdownItem
                      onClick={() => { setProfileOpen(false); navigate("/admin/settings"); }}
                      icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                      label="Settings"
                    />
                  </>
                )}
              </div>

                <div className="border-t border-gray-100 dark:border-slate-700 py-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function DropdownItem({ onClick, icon, label }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition">
      <span className="text-gray-400 dark:text-slate-400 shrink-0">{icon}</span>
      {label}
    </button>
  );
}

export default Header;