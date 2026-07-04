import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useState, useRef, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import { logoutUser } from "../../services/authService";

const links = [
  {
    to: "/student/dashboard",
    label: "Dashboard",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    to: "/student/profile",
    label: "My Profile",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    to: "/student/exam-instructions",
    label: "Start Exam",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    to: "/student/history",
    label: "Exam History",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    to: "/student/score-analyzer",
    label: "Score Analyzer",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    to: "/student/certificate",
    label: "Certificate",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
  {
    to: "/student/about",
    label: "About",
    icon: (
      <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

/* ── Animated label ─────────────────────────────────────────────────────── */
function SideLabel({ children, collapsed }) {
  return (
    <span
      className="text-sm font-medium truncate select-none leading-none"
      style={{
        opacity:       collapsed ? 0 : 1,
        transform:     collapsed ? "translateX(-8px)" : "translateX(0)",
        transition:    "opacity 200ms ease, transform 220ms ease",
        pointerEvents: collapsed ? "none" : "auto",
        overflow:      "hidden",
        whiteSpace:    "nowrap",
        maxWidth:      collapsed ? 0 : "160px",
        display:       "block",
      }}
    >
      {children}
    </span>
  );
}

/* ── StudentSidebar — hover-only open/close, no toggle button ───────────── */
function StudentSidebar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Always starts collapsed; hover expands
  const [collapsed, setCollapsed] = useState(true);
  const enterTimer = useRef(null);
  const leaveTimer = useRef(null);

  useEffect(() => () => {
    clearTimeout(enterTimer.current);
    clearTimeout(leaveTimer.current);
  }, []);

  const handleMouseEnter = () => {
    clearTimeout(leaveTimer.current);
    enterTimer.current = setTimeout(() => setCollapsed(false), 150);
  };

  const handleMouseLeave = () => {
    clearTimeout(enterTimer.current);
    leaveTimer.current = setTimeout(() => setCollapsed(true), 250);
  };

  const handleLogout = () => {
    logoutUser();
    logout();
    navigate("/");
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : (user?.username?.[0] || "S").toUpperCase();

  return (
    <div
      className={`relative flex flex-col min-h-screen
        bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
        text-white shrink-0 shadow-2xl overflow-hidden
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[68px]" : "w-64"}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Logo ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 border-b border-slate-700/70 px-4 py-5 shrink-0 min-h-[72px]">
        <img
          src="/logo.png"
          alt="WisdomQuantums"
          className="w-9 h-9 object-contain shrink-0 drop-shadow-md"
        />
        <div
          style={{
            opacity:    collapsed ? 0 : 1,
            transform:  collapsed ? "translateX(-8px)" : "translateX(0)",
            transition: "opacity 200ms ease, transform 220ms ease",
            overflow:   "hidden",
            whiteSpace: "nowrap",
          }}
        >
          <p className="text-sm font-bold text-white leading-tight">WisdomQuantums</p>
          <p className="text-xs text-white/70 leading-tight">Student Panel</p>
        </div>
      </div>

      {/* ── User card ─────────────────────────────────────────────────────── */}
      <div className="px-2 pt-4 pb-3">
        <div className="flex items-center gap-3 bg-slate-700/50 rounded-xl px-3 py-2.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 border-2 border-indigo-400/30">
            {user?.profilePhoto ? (
              <img src={user.profilePhoto} alt="profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white">
                {initials}
              </div>
            )}
          </div>
          <div
            style={{
              opacity:    collapsed ? 0 : 1,
              transform:  collapsed ? "translateX(-6px)" : "translateX(0)",
              transition: "opacity 180ms ease, transform 200ms ease",
              overflow:   "hidden",
              flex:       1,
              whiteSpace: "nowrap",
            }}
          >
            <p className="text-sm font-semibold text-white truncate leading-tight">
              {user?.name || user?.username}
            </p>
            <p className="text-xs text-white/70 truncate leading-tight">
              {user?.college || "Student"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Nav section label ─────────────────────────────────────────────── */}
      <div
        className="px-5 mb-1 overflow-hidden"
        style={{
          maxHeight:  collapsed ? "0px" : "24px",
          opacity:    collapsed ? 0 : 1,
          transition: "max-height 250ms ease, opacity 180ms ease",
        }}
      >
        <p className="text-xs font-semibold text-white/60 uppercase tracking-widest whitespace-nowrap">
          Navigation
        </p>
      </div>

      {/* ── Nav links ─────────────────────────────────────────────────────── */}
      <nav className="flex flex-col gap-0.5 px-2 flex-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            title={collapsed ? link.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            {link.icon}
            <SideLabel collapsed={collapsed}>{link.label}</SideLabel>
          </NavLink>
        ))}
      </nav>

      {/* ── Logout ────────────────────────────────────────────────────────── */}
      <div className="px-2 py-3 border-t border-slate-700/70 shrink-0">
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/10 hover:text-red-200 transition-all duration-150"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <SideLabel collapsed={collapsed}>Logout</SideLabel>
        </button>
      </div>
    </div>
  );
}

export default StudentSidebar;
