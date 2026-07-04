import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/common/AdminLayout";
import { AuthContext } from "../../context/AuthContext";
import { logoutUser } from "../../services/authService";

/* ── Toggle switch ── */
function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? "bg-blue-600" : "bg-slate-200"
      }`}>
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
        checked ? "translate-x-6" : "translate-x-1"
      }`} />
    </button>
  );
}

/* ── Section card ── */
function Section({ title, description, icon, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-lg shrink-0">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">{title}</h3>
          {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

/* ── Setting row ── */
function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-slate-50 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/* ══ AdminSettings Page ══════════════════════════════════════════════════════ */
export default function AdminSettings() {
  const navigate      = useNavigate();
  const { logout }    = useContext(AuthContext);

  // ── Notification settings (stored in localStorage) ──
  const [notifSettings, setNotifSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem("adminNotifSettings") || "{}"); } catch { return {}; }
  });

  // ── Portal settings (stored in localStorage) ──
  const [portalSettings, setPortalSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adminPortalSettings") || JSON.stringify({
        portalName:     "WisdomQuantums Exam Portal",
        supportEmail:   "",
        examTimePerQ:   60,
        maxViolations:  3,
        autoSubmit:     true,
      }));
    } catch { return { portalName: "WisdomQuantums Exam Portal", examTimePerQ: 60, maxViolations: 3, autoSubmit: true, supportEmail: "" }; }
  });

  const [settingsSaved, setSettingsSaved] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const updateNotif = (key, value) => {
    const updated = { ...notifSettings, [key]: value };
    setNotifSettings(updated);
    localStorage.setItem("adminNotifSettings", JSON.stringify(updated));
  };

  const savePortalSettings = () => {
    localStorage.setItem("adminPortalSettings", JSON.stringify(portalSettings));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleLogout = () => {
    logoutUser();
    logout();
    navigate("/");
  };

  // System info
  const systemInfo = [
    { label: "Platform",     value: "WisdomQuantums CBT v1.0" },
    { label: "Environment",  value: "Development" },
    { label: "API Base URL", value: "http://localhost:5000/api" },
    { label: "Frontend",     value: "React 19 + Vite + Tailwind CSS" },
    { label: "Backend",      value: "Node.js + Express + MongoDB" },
    { label: "Auth",         value: "JWT (7 days expiry)" },
  ];

  return (
    <AdminLayout>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-500 text-sm mt-0.5">Configure your portal and account preferences</p>
        </div>
        <div className="flex items-center gap-3">
          {settingsSaved && (
            <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
              ✅ Settings saved
            </span>
          )}
          <button onClick={() => navigate("/admin/profile")}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 px-4 py-2 rounded-xl transition">
            👤 My Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Left: Main settings ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Portal Configuration */}
          <Section icon="🏛️" title="Portal Configuration" description="Customize exam portal settings">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Portal Name</label>
                <input type="text" value={portalSettings.portalName}
                  onChange={(e) => setPortalSettings((p) => ({ ...p, portalName: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50 focus:bg-white transition" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Support Email</label>
                <input type="email" value={portalSettings.supportEmail}
                  placeholder="support@example.com"
                  onChange={(e) => setPortalSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50 focus:bg-white transition" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Time Per Question (sec)
                  </label>
                  <input type="number" min={10} max={300} value={portalSettings.examTimePerQ}
                    onChange={(e) => setPortalSettings((p) => ({ ...p, examTimePerQ: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50 focus:bg-white transition" />
                  <p className="text-[10px] text-slate-400 mt-1">Default: 60 seconds per question</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Max Violations Before Submit
                  </label>
                  <input type="number" min={1} max={10} value={portalSettings.maxViolations}
                    onChange={(e) => setPortalSettings((p) => ({ ...p, maxViolations: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50 focus:bg-white transition" />
                  <p className="text-[10px] text-slate-400 mt-1">Auto-submit after N violations</p>
                </div>
              </div>
              <SettingRow label="Auto-submit on violations"
                description="Automatically submit exam when max violations are reached">
                <Toggle checked={portalSettings.autoSubmit}
                  onChange={(v) => setPortalSettings((p) => ({ ...p, autoSubmit: v }))} />
              </SettingRow>
              <div className="pt-2">
                <button onClick={savePortalSettings}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition shadow-sm shadow-blue-100">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Save Settings
                </button>
              </div>
            </div>
          </Section>

          {/* Notification Preferences */}
          <Section icon="🔔" title="Notification Preferences" description="Control what you get notified about">
            <div className="space-y-1">
              {[
                { key: "examSubmitted",  label: "Exam Submissions",       desc: "When a student submits an exam" },
                { key: "newStudent",     label: "New Student Registered",  desc: "When a new student account is created" },
                { key: "highViolation",  label: "High Violation Alert",    desc: "When a student reaches high risk level" },
                { key: "cameraOff",      label: "Camera Off Warning",      desc: "When a student's camera goes offline during exam" },
                { key: "browserAlerts",  label: "Browser Notifications",   desc: "Show browser push notifications" },
              ].map((n) => (
                <SettingRow key={n.key} label={n.label} description={n.desc}>
                  <Toggle checked={notifSettings[n.key] ?? true}
                    onChange={(v) => updateNotif(n.key, v)} />
                </SettingRow>
              ))}
            </div>
          </Section>

          {/* Appearance */}
          <Section icon="🎨" title="Appearance" description="UI display preferences">
            <div className="space-y-1">
              {[
                { key: "compactTable", label: "Compact Tables",    desc: "Show more rows with reduced padding" },
                { key: "showAvatar",   label: "Show Avatars",      desc: "Display profile photos in student lists" },
                { key: "animateSidebar", label: "Animate Sidebar", desc: "Smooth sidebar collapse animation" },
              ].map((n) => (
                <SettingRow key={n.key} label={n.label} description={n.desc}>
                  <Toggle checked={notifSettings[n.key] ?? true}
                    onChange={(v) => updateNotif(n.key, v)} />
                </SettingRow>
              ))}
            </div>
          </Section>
        </div>

        {/* ── Right: System info + Danger zone ── */}
        <div className="space-y-5">

          {/* System Info */}
          <Section icon="ℹ️" title="System Information" description="Platform details">
            <div className="space-y-3">
              {systemInfo.map((item) => (
                <div key={item.label}>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                  <p className="text-xs font-medium text-slate-700 mt-0.5 break-all">{item.value}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Account */}
          <Section icon="👤" title="Account" description="Manage your admin account">
            <div className="space-y-2">
              {[
                { label: "Edit Profile",     path: "/admin/profile",         icon: "✏️",  color: "hover:bg-blue-50 hover:text-blue-600"   },
                { label: "Change Password",  path: "/admin/change-password", icon: "🔒", color: "hover:bg-indigo-50 hover:text-indigo-600" },
                { label: "Activity Logs",    path: "/admin/activity",        icon: "📋", color: "hover:bg-slate-50 hover:text-slate-700"   },
                { label: "Camera Monitor",   path: "/admin/camera-monitor",  icon: "📹", color: "hover:bg-slate-50 hover:text-slate-700"   },
              ].map((l) => (
                <button key={l.path} onClick={() => navigate(l.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-600 rounded-xl transition text-left border border-transparent hover:border-slate-200 ${l.color}`}>
                  <span className="text-base">{l.icon}</span>
                  {l.label}
                  <svg className="w-3.5 h-3.5 ml-auto text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ))}
            </div>
          </Section>

          {/* Danger Zone */}
          <div className="bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-red-100 bg-red-50 flex items-center gap-3">
              <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center text-lg shrink-0">⚠️</div>
              <div>
                <h3 className="text-sm font-bold text-red-800">Danger Zone</h3>
                <p className="text-xs text-red-500 mt-0.5">Irreversible or sensitive actions</p>
              </div>
            </div>
            <div className="p-5 space-y-3">
              {/* Logout all sessions */}
              {!showLogoutConfirm ? (
                <button onClick={() => setShowLogoutConfirm(true)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition text-left">
                  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Sign Out
                </button>
              ) : (
                <div className="border border-red-300 rounded-xl p-4 bg-red-50">
                  <p className="text-sm font-semibold text-red-800 mb-3">Are you sure you want to sign out?</p>
                  <div className="flex gap-2">
                    <button onClick={() => setShowLogoutConfirm(false)}
                      className="flex-1 py-2 border border-slate-300 text-slate-600 text-xs font-semibold rounded-lg hover:bg-white transition">
                      Cancel
                    </button>
                    <button onClick={handleLogout}
                      className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition">
                      Sign Out
                    </button>
                  </div>
                </div>
              )}

              <div className="text-xs text-slate-400 leading-relaxed bg-slate-50 rounded-xl p-3">
                <p className="font-semibold text-slate-500 mb-1">Note</p>
                Student data, exam records, and activity logs are stored in the database and can only be managed from the respective admin pages.
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
