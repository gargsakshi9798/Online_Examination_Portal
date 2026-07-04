import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboardStats } from "../../services/adminService";
import AdminLayout from "../../components/common/AdminLayout";
import { AuthContext } from "../../context/AuthContext";
import { SkeletonList, EmptyState } from "../../components/ui";

/* ── Stat card config ─────────────────────────────────────────────────────── */
const statCards = [
  {
    key: "totalRegisteredUsers",
    label: "Registered Users",
    icon: "👥",
    gradient: "from-blue-500 to-blue-700",
    glow: "shadow-blue-200",
    textColor: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-100",
    bar: "bg-blue-500",
  },
  {
    key: "totalQuestions",
    label: "Total Questions",
    icon: "📝",
    gradient: "from-emerald-500 to-emerald-700",
    glow: "shadow-emerald-200",
    textColor: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
    bar: "bg-emerald-500",
  },
  {
    key: "totalExamsConducted",
    label: "Exams Conducted",
    icon: "📋",
    gradient: "from-violet-500 to-violet-700",
    glow: "shadow-violet-200",
    textColor: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-100",
    bar: "bg-violet-500",
  },
  {
    key: "totalExamAttempts",
    label: "Exam Attempts",
    icon: "🔄",
    gradient: "from-orange-500 to-orange-700",
    glow: "shadow-orange-200",
    textColor: "text-orange-600",
    bg: "bg-orange-50",
    border: "border-orange-100",
    bar: "bg-orange-500",
  },
  {
    key: "totalResultsGenerated",
    label: "Results Generated",
    icon: "📊",
    gradient: "from-rose-500 to-rose-700",
    glow: "shadow-rose-200",
    textColor: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-100",
    bar: "bg-rose-500",
  },
];

/* ── Quick actions ────────────────────────────────────────────────────────── */
const quickActions = [
  { label: "Add Question", path: "/admin/questions", icon: "➕", color: "bg-emerald-500 hover:bg-emerald-600", ring: "ring-emerald-200" },
  { label: "View Students", path: "/admin/students", icon: "👥", color: "bg-blue-500 hover:bg-blue-600", ring: "ring-blue-200" },
  { label: "View Results", path: "/admin/results", icon: "📊", color: "bg-violet-500 hover:bg-violet-600", ring: "ring-violet-200" },
  { label: "Analytics", path: "/admin/analytics", icon: "📈", color: "bg-orange-500 hover:bg-orange-600", ring: "ring-orange-200" },
];

/* ── Risk config ──────────────────────────────────────────────────────────── */
const riskConfig = {
  low:      { badge: "bg-emerald-100 text-emerald-700 border border-emerald-200", dot: "bg-emerald-500", icon: "✅" },
  medium:   { badge: "bg-yellow-100  text-yellow-700  border border-yellow-200",  dot: "bg-yellow-500",  icon: "⚠️" },
  high:     { badge: "bg-orange-100  text-orange-700  border border-orange-200",  dot: "bg-orange-500",  icon: "🔶" },
  critical: { badge: "bg-red-100     text-red-700     border border-red-200",     dot: "bg-red-500",     icon: "🚨" },
};

/* ── StatCard ─────────────────────────────────────────────────────────────── */
function StatCard({ card, value, loading, index }) {
  return (
    <div
      className={`
        relative overflow-hidden bg-white dark:bg-slate-800 rounded-2xl border ${card.border} dark:border-slate-700
        shadow-lg ${card.glow} hover:shadow-xl hover:-translate-y-1
        transition-all duration-300 cursor-default
      `}
      style={{
        opacity: 0,
        animation: `cardEnter 0.5s ease-out ${index * 80}ms forwards`,
      }}
    >
      {/* Top gradient bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${card.gradient}`} />

      <div className="p-5 flex items-start gap-4">
        {/* Icon bubble */}
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-2xl shadow-md shrink-0`}>
          {card.icon}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
            {card.label}
          </p>
          {loading ? (
            <div className="flex flex-col gap-1.5">
              <div className="h-8 w-20 shimmer rounded-lg" />
              <div className="h-2 w-full shimmer rounded-full" />
            </div>
          ) : (
            <>
              <p className={`text-3xl font-extrabold leading-none ${card.textColor}`}>
                {(value ?? 0).toLocaleString()}
              </p>
              {/* Mini accent bar */}
              <div className="mt-2 h-1 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full ${card.bar} rounded-full transition-all duration-1000`}
                  style={{ width: `${Math.min(100, ((value ?? 0) / 200) * 100)}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Main Dashboard ───────────────────────────────────────────────────────── */
function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalRegisteredUsers: 0, totalQuestions: 0, totalExamsConducted: 0,
    totalExamAttempts: 0, totalResultsGenerated: 0, recentActivities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const recentActivities = stats.recentActivities || [];

  return (
    <AdminLayout>
      {/* Keyframe injected inline — works without styled-jsx or extra CSS file */}
      <style>{`
        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(20px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
      `}</style>

      {/* ── Welcome Banner ── */}
      <div
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1a237e] via-[#283593] to-[#1565c0] text-white mb-7"
        style={{ animation: "fadeSlideUp 0.4s ease-out both" }}
      >
        <div className="absolute -top-8 -right-8 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
        <div className="relative px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-blue-200 text-xs font-semibold uppercase tracking-widest mb-0.5">
              {(() => { const h = new Date().getHours(); return h < 12 ? "Good Morning 🌅" : h < 17 ? "Good Afternoon ☀️" : "Good Evening 🌙"; })()}
            </p>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              Welcome back, {user?.name || "Admin"}
              <span className="animate-bounce inline-block">👋</span>
            </h1>
            <p className="text-blue-200/70 text-sm mt-0.5">
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="bg-white/15 border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                👥 {stats.totalRegisteredUsers ?? "—"} Students
              </span>
              <span className="bg-white/15 border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                📋 {stats.totalExamAttempts ?? "—"} Attempts
              </span>
              <span className="bg-white/15 border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                📝 {stats.totalQuestions ?? "—"} Questions
              </span>
            </div>
          </div>
          <button
            onClick={() => navigate("/admin/analytics")}
            className="self-start sm:self-center flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur text-white text-sm px-5 py-2.5 rounded-xl transition border border-white/30 font-semibold whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View Analytics
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* ── Stat cards grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {statCards.map((card, i) => (
          <StatCard key={card.key} card={card} value={stats[card.key]} loading={loading} index={i} />
        ))}
      </div>

      {/* ── Summary + Quick Actions row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">

        {/* Dashboard summary panel */}
        <div
          className="bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 rounded-2xl p-5 text-white flex flex-col justify-between shadow-xl"
          style={{ animation: "fadeSlideUp 0.5s 0.3s ease-out both" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📌</span>
            <p className="text-xs uppercase tracking-widest font-bold text-slate-400 dark:text-slate-500 dark:text-slate-500">Dashboard Summary</p>
          </div>
          <ul className="space-y-3 flex-1">
            {[
              { label: "Registered Users", value: stats.totalRegisteredUsers, color: "text-blue-300",   dot: "bg-blue-400" },
              { label: "Questions",        value: stats.totalQuestions,       color: "text-emerald-300",dot: "bg-emerald-400" },
              { label: "Exams Conducted",  value: stats.totalExamsConducted,  color: "text-violet-300", dot: "bg-violet-400" },
              { label: "Attempts",         value: stats.totalExamAttempts,    color: "text-orange-300", dot: "bg-orange-400" },
              { label: "Results",          value: stats.totalResultsGenerated,color: "text-rose-300",   dot: "bg-rose-400" },
            ].map((item) => (
              <li key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${item.dot} shrink-0`} />
                  <span className="text-sm text-slate-400 dark:text-slate-500 dark:text-slate-500">{item.label}</span>
                </div>
                {loading
                  ? <div className="h-4 w-10 bg-slate-700 rounded shimmer" />
                  : <span className={`text-base font-bold ${item.color}`}>{(item.value ?? 0).toLocaleString()}</span>
                }
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-3 border-t border-slate-700 text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
            Updated just now
          </div>
        </div>

        {/* Quick actions */}
        <div
          className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 dark:border-slate-700 shadow-sm p-5"
          style={{ animation: "fadeSlideUp 0.5s 0.35s ease-out both" }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-base">⚡</span>
            <h2 className="text-sm font-bold text-gray-700 dark:text-slate-200 dark:text-slate-200 uppercase tracking-wider">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, i) => (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                style={{ animation: `cardEnter 0.4s ${0.4 + i * 0.07}s ease-out both` }}
                className={`
                  ${action.color} text-white flex items-center gap-3
                  px-4 py-3.5 rounded-xl text-sm font-semibold
                  transition-all duration-200 shadow-md hover:shadow-lg
                  hover:-translate-y-0.5 ring-2 ring-transparent hover:${action.ring}
                `}
              >
                <span className="text-xl">{action.icon}</span>
                {action.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recent Activities ── */}
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 dark:border-slate-700 shadow-sm overflow-hidden"
        style={{ animation: "fadeSlideUp 0.5s 0.45s ease-out both" }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60 dark:bg-slate-900/60">
          <div className="flex items-center gap-2">
            <span className="text-base">🕐</span>
            <div>
              <h2 className="text-sm font-bold text-gray-800 dark:text-slate-100 dark:text-white">Recent Activities</h2>
              <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">Latest exam sessions &amp; proctoring events</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/admin/activity")}
            className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition"
          >
            View all
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {loading ? (
          <SkeletonList rows={6} />
        ) : recentActivities.length === 0 ? (
          <EmptyState variant="activity" compact />
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-slate-700">
            {recentActivities.map((log, i) => {
              const studentName = log.userId?.name || log.userId?.username || "Unknown Student";
              const risk        = log.riskLevel || "low";
              const rc          = riskConfig[risk] || riskConfig.low;
              const timeLabel   = log.updatedAt
                ? new Date(log.updatedAt).toLocaleString("en-IN", {
                    day: "2-digit", month: "short",
                    hour: "2-digit", minute: "2-digit",
                  })
                : "—";
              const duration =
                log.examStartedAt && log.examEndedAt
                  ? `${Math.round((new Date(log.examEndedAt) - new Date(log.examStartedAt)) / 60000)} min`
                  : log.examStartedAt ? "In progress" : "—";

              return (
                <div
                  key={log._id}
                  style={{ animation: `fadeSlideUp 0.35s ${i * 50}ms ease-out both` }}
                  className="flex items-center gap-4 px-6 py-3.5 hover:bg-blue-50/30 transition-colors"
                >
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm">
                    {studentName[0].toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 dark:text-white truncate">{studentName}</p>
                    <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>{timeLabel}</span>
                      <span className="text-gray-200">·</span>
                      <span>{duration}</span>
                      <span className="text-gray-200">·</span>
                      <span>
                        <span className="font-medium text-gray-600 dark:text-slate-300 dark:text-slate-300">{log.totalViolations ?? 0}</span> violations
                      </span>
                    </p>
                  </div>

                  {/* Risk badge */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${rc.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${rc.dot}`} />
                    {risk.charAt(0).toUpperCase() + risk.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {!loading && recentActivities.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60 dark:bg-slate-900/60 flex justify-between items-center text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
            <span>Showing last <strong className="text-gray-600 dark:text-slate-300 dark:text-slate-300">{recentActivities.length}</strong> sessions</span>
            <button
              onClick={() => navigate("/admin/activity")}
              className="text-blue-600 hover:underline font-semibold"
            >
              Full activity log →
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
