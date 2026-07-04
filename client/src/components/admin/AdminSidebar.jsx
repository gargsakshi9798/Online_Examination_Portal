import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { logoutUser } from "../../services/authService";
import { getAllForgotRequests } from "../../services/adminService";

/* ── Nav structure ────────────────────────────────────────────────────────── */
const navGroups = [
  {
    label: "Overview",
    items: [
      {
        to: "/admin/dashboard",
        label: "Dashboard",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        ),
      },
      {
        to: "/admin/analytics",
        label: "Analytics",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        to: "/admin/students",
        label: "User Management",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
      },
      {
        to: "/admin/questions",
        label: "Questions",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
      },
      {
        to: "/admin/results",
        label: "Results",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
      },
      {
        to: "/admin/forgot-requests",
        label: "Password Requests",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Proctoring",
    items: [
      {
        to: "/admin/activity",
        label: "Activity Logs",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        ),
      },
      {
        to: "/admin/camera-monitor",
        label: "Camera Monitor",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        to: "/admin/roles",
        label: "Roles & Permissions",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        ),
      },
      {
        to: "/admin/settings",
        label: "Settings",
        icon: (
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
      },
    ],
  },
];

const accountLinks = [
  {
    to: "/admin/profile",
    label: "My Profile",
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    to: "/admin/change-password",
    label: "Change Password",
    icon: (
      <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
];

/* ── Animated text label ─────────────────────────────────────────────────── */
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

/* ── NavItem ─────────────────────────────────────────────────────────────── */
function NavItem({ to, label, icon, collapsed, badge }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group ${
          isActive
            ? "bg-blue-600 shadow-md shadow-blue-900/40"
            : "hover:bg-white/10"
        }`
      }
      style={({ isActive }) => ({ color: isActive ? "#ffffff" : "#cbd5e1" })}
    >
      <span className="shrink-0 relative">
        {icon}
        {badge > 0 && collapsed && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] bg-red-500 rounded-full flex items-center justify-center text-[8px] font-bold text-white px-0.5">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </span>

      <SideLabel collapsed={collapsed}>{label}</SideLabel>

      {badge > 0 && (
        <span
          className="ml-auto min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white px-1 shrink-0"
          style={{ opacity: collapsed ? 0 : 1, transition: "opacity 200ms ease" }}
        >
          {badge > 9 ? "9+" : badge}
        </span>
      )}
    </NavLink>
  );
}

/* ── AdminSidebar — hover-only open/close, no toggle button ─────────────── */
function AdminSidebar({ collapsed }) {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const data = await getAllForgotRequests();
        setPendingCount(data.filter((r) => r.status === "pending").length);
      } catch { /* ignore */ }
    };
    fetchPending();
    const interval = setInterval(fetchPending, 60_000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logoutUser();
    logout();
    navigate("/");
  };

  const initials = (user?.name || user?.username || "A")
    .split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <aside
      className={`relative flex flex-col h-full
        bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900
        text-white shrink-0 overflow-hidden
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[68px]" : "w-64"}`}
    >
      {/* ── Brand ─────────────────────────────────────────────────────────── */}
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
          <p className="text-[10px] leading-tight" style={{ color: "#94a3b8" }}>Admin Panel</p>
        </div>
      </div>

      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4 scrollbar-none">
        {navGroups.map((group) => (
          <div key={group.label}>
            {/* Group label */}
            <div
              className="px-3 mb-1 overflow-hidden"
              style={{
                maxHeight:  collapsed ? "0px" : "24px",
                opacity:    collapsed ? 0 : 1,
                transition: "max-height 250ms ease, opacity 180ms ease",
              }}
            >
              <p style={{ color: "#64748b" }} className="text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap">
                {group.label}
              </p>
            </div>
            {/* Collapsed divider */}
            <div
              style={{
                opacity:    collapsed ? 1 : 0,
                transition: "opacity 200ms ease",
                borderTop:  "1px solid rgba(148,163,184,0.2)",
                margin:     collapsed ? "0 8px 6px" : "0 8px",
              }}
            />
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem
                  key={item.to}
                  {...item}
                  collapsed={collapsed}
                  badge={item.to === "/admin/forgot-requests" ? pendingCount : 0}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── Bottom ───────────────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-slate-700/70 px-2 py-3 space-y-0.5">
        {/* Account label */}
        <div
          className="px-3 mb-1 overflow-hidden"
          style={{
            maxHeight:  collapsed ? "0px" : "24px",
            opacity:    collapsed ? 0 : 1,
            transition: "max-height 250ms ease, opacity 180ms ease",
          }}
        >
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">
            Account
          </p>
        </div>

        {accountLinks.map((link) => (
          <NavItem key={link.to} {...link} collapsed={collapsed} />
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          title={collapsed ? "Sign Out" : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-150"
        >
          <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <SideLabel collapsed={collapsed}>Logout</SideLabel>
        </button>

        {/* Admin card */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-700/50 mt-1">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white shrink-0 overflow-hidden">
            {user?.profilePhoto
              ? <img src={user.profilePhoto} alt="" className="w-8 h-8 object-cover" />
              : initials}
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
            <p className="text-[10px] text-slate-400 leading-tight">Administrator</p>
          </div>
          <span
            className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
            style={{ opacity: collapsed ? 0 : 1, transition: "opacity 180ms ease" }}
          />
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
