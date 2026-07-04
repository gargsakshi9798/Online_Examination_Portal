import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getExamHistory } from "../../services/studentService";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";
import {
  Spinner,
  DotLoader,
  SkeletonCard,
  SkeletonDashboard,
  EmptyState,
  Pagination,
  usePagination,
  useToast,
  ToastContainer,
  ConfirmDialog,
} from "../../components/ui";

/* ── helpers ─────────────────────────────────────────────────────────────── */
const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

const getPct  = (r) => (r.total > 0 ? Math.round((r.score / r.total) * 100) : 0);

const scoreColor = (pct) =>
  pct >= 75 ? "text-emerald-600 bg-emerald-50 border-emerald-200"
  : pct >= 50 ? "text-amber-600 bg-amber-50 border-amber-200"
  : "text-red-600 bg-red-50 border-red-200";

const barColor = (pct) =>
  pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";

/* ══ StudentDashboard ═══════════════════════════════════════════════════════ */
function StudentDashboard() {
  const { user }                      = useContext(AuthContext);
  const navigate                       = useNavigate();
  const { toasts, showToast, dismiss } = useToast();
  const toastShown                     = useRef(false);

  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [retaking, setRetaking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  /* ── Pagination for recent results ── */
  const { paginated, paginationProps } = usePagination(history, 5);

  /* ── Load history ── */
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getExamHistory();
        setHistory(data);
        if (data.length > 0 && !toastShown.current) {
          toastShown.current = true;
          showToast(`Welcome back! You have ${data.length} exam attempt${data.length > 1 ? "s" : ""}.`, "info");
        }
      } catch (err) {
        const msg = !navigator.onLine
          ? "No internet. Check your connection."
          : err?.response?.data?.message || "Failed to load exam history.";
        showToast(msg, "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []); // eslint-disable-line

  /* ── Derived stats ── */
  const attempts  = history.length;
  const avgScore  = attempts ? (history.reduce((s, r) => s + r.score, 0) / attempts).toFixed(1) : null;
  const bestEntry = attempts ? history.reduce((a, b) => getPct(a) >= getPct(b) ? a : b) : null;
  const passCount = history.filter((r) => getPct(r) >= 50).length;
  const passRate  = attempts ? Math.round((passCount / attempts) * 100) : 0;
  const avgPct    = attempts ? Math.round(history.reduce((s, r) => s + getPct(r), 0) / attempts) : 0;

  /* ── Spark trend (last 7) ── */
  const spark = [...history].reverse().slice(-7).map(getPct);
  const sparkMax = Math.max(...spark, 1);

  /* ── Handle retake click ── */
  const handleRetakeClick = () => {
    if (attempts > 0) {
      setShowConfirm(true);
    } else {
      navigate("/student/exam-instructions");
    }
  };
  const handleRetakeConfirm = () => {
    setShowConfirm(false);
    setRetaking(true);
    setTimeout(() => {
      setRetaking(false);
      navigate("/student/exam-instructions");
    }, 600);
  };

  const stats = [
    { label: "Exams Taken",   value: attempts,          sub: "Total attempts",   icon: "📋", color: "text-blue-600",    bg: "bg-blue-50"    },
    { label: "Average Score", value: avgScore ?? "—",   sub: `${avgPct}% avg`,   icon: "📈", color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Best Score",    value: bestEntry ? `${bestEntry.score}/${bestEntry.total || 10}` : "—", sub: "Personal best", icon: "🏆", color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Pass Rate",     value: `${passRate}%`,    sub: `${passCount} passed`, icon: "✅", color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  const quickActions = [
    { label: "Start Exam",    desc: "Begin a new examination",   path: null,                    gradient: "from-indigo-600 to-purple-600", emoji: "▶️",  onClick: handleRetakeClick },
    { label: "Exam History",  desc: "View all past results",      path: "/student/history",     gradient: "from-blue-500 to-cyan-500",    emoji: "📋", onClick: null },
    { label: "My Profile",    desc: "Update your details",        path: "/student/profile",     gradient: "from-emerald-500 to-teal-500", emoji: "👤", onClick: null },
    { label: "Score Analyzer",desc: "Analyse your performance",   path: "/student/score-analyzer", gradient: "from-violet-500 to-purple-600", emoji: "📊", onClick: null },
    { label: "Certificate",   desc: "Download your certificate",  path: "/student/certificate", gradient: "from-rose-500 to-pink-600",    emoji: "🎓", onClick: null },
  ];

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  })();

  /* ── Full page loading ── */
  if (loading) return (
    <StudentLayout>
      <SkeletonDashboard />
    </StudentLayout>
  );

  return (
    <StudentLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />

      {/* ── Confirm retake dialog ── */}
      <ConfirmDialog
        open={showConfirm}
        title="Start New Exam?"
        message={`You've already taken ${attempts} exam${attempts > 1 ? "s" : ""}. Starting a new exam will begin a fresh attempt. Make sure you're ready.`}
        confirmLabel={retaking ? "Starting…" : "Yes, Start Exam"}
        cancelLabel="Not Yet"
        variant="info"
        loading={retaking}
        onConfirm={handleRetakeConfirm}
        onCancel={() => setShowConfirm(false)}
      />

      {/* ══ Welcome Banner ══════════════════════════════════════════════════ */}
      <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-6 mb-6 overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-10 -right-10 w-64 h-64 bg-white rounded-full"/>
          <div className="absolute -bottom-16 -left-10 w-48 h-48 bg-white rounded-full"/>
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-indigo-200 text-sm font-medium mb-1">{greeting} 👋</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{user?.name || user?.username}</h1>
            <p className="text-indigo-200 text-sm mt-1">
              {user?.course && user?.branch
                ? `${user.course} · ${user.branch}`
                : user?.college || "Ready to ace your next exam?"}
            </p>
            {attempts > 0 && (
              <div className="flex items-center gap-3 mt-3">
                <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  🎯 {passRate}% Pass Rate
                </span>
                <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  ⭐ Best: {bestEntry ? `${getPct(bestEntry)}%` : "—"}
                </span>
              </div>
            )}
          </div>
          <button onClick={handleRetakeClick}
            className="self-start sm:self-center bg-white/20 hover:bg-white/30 backdrop-blur text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition border border-white/30 flex items-center gap-2">
            {retaking ? <DotLoader color="bg-white"/> : <>▶ Start Exam</>}
          </button>
        </div>
      </div>

      {/* ══ Stat Cards ══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow border border-slate-100 dark:border-slate-700 animate-fade-in">
            <div className={`w-11 h-11 ${s.bg} ${s.color} rounded-xl flex items-center justify-center text-xl mb-3`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{s.value}</p>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{s.label}</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ══ Score Trend + Quick Actions ═════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">

        {/* Trend sparkline */}
        {spark.length >= 2 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Score Trend</h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">Last {spark.length} attempts</p>
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${scoreColor(spark[spark.length - 1])}`}>
                Latest: {spark[spark.length - 1]}%
              </span>
            </div>
            <div className="flex items-end gap-2 h-16">
              {spark.map((pct, i) => {
                const h = Math.max(6, Math.round((pct / sparkMax) * 64));
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className={`w-full ${barColor(pct)} rounded-t-md transition-all duration-500 relative`}
                      style={{ height: h }}>
                      <div className="hidden group-hover:flex absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap">
                        {pct}%
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 ${spark.length < 2 ? "lg:col-span-3" : ""}`}>
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-2">
            {quickActions.map((a) => (
              <button key={a.label}
                onClick={a.onClick || (() => navigate(a.path))}
                className={`bg-gradient-to-r ${a.gradient} text-white rounded-xl px-4 py-3 flex items-center gap-3 hover:opacity-90 transition text-left shadow-sm`}>
                <span className="text-xl shrink-0">{a.emoji}</span>
                <div>
                  <p className="font-semibold text-sm leading-tight">{a.label}</p>
                  <p className="text-xs text-white/70">{a.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══ Recent Results with Pagination ══════════════════════════════════ */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Recent Results</h2>
            {attempts > 0 && (
              <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{attempts} total attempt{attempts > 1 ? "s" : ""}</p>
            )}
          </div>
          {attempts > 0 && (
            <button onClick={() => navigate("/student/history")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition flex items-center gap-1">
              View All
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          )}
        </div>

        {/* Content */}
        {history.length === 0 ? (
          <EmptyState
            variant="results"
            action={{ label: "Take First Exam", onClick: () => navigate("/student/exam-instructions") }}
          />
        ) : (
          <>
            {/* Table — desktop */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-left text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3 font-semibold">#</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Time</th>
                    <th className="px-5 py-3 font-semibold">Score</th>
                    <th className="px-5 py-3 font-semibold">Progress</th>
                    <th className="px-5 py-3 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                  {paginated.map((r, i) => {
                    const pct  = getPct(r);
                    const pass = pct >= 50;
                    const rowN = (paginationProps.page - 1) * 5 + i + 1;
                    return (
                      <tr key={r._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/50 transition-colors animate-fade-in">
                        <td className="px-5 py-3.5 text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs font-medium">{rowN}</td>
                        <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200 text-xs">{fmtDate(r.examDate || r.createdAt)}</td>
                        <td className="px-5 py-3.5 text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs">{fmtTime(r.examDate || r.createdAt)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${scoreColor(pct)}`}>
                            {r.score}/{r.total || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 w-36">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-full ${barColor(pct)} rounded-full transition-all duration-700`}
                                style={{ width: `${pct}%` }}/>
                            </div>
                            <span className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 w-7">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                          }`}>
                            {pass ? "✓ Pass" : "✗ Fail"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {paginated.map((r, i) => {
                const pct  = getPct(r);
                const pass = pct >= 50;
                return (
                  <div key={r._id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{fmtDate(r.examDate || r.createdAt)}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500">{fmtTime(r.examDate || r.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold border px-2 py-0.5 rounded-lg ${scoreColor(pct)}`}>
                          {r.score}/{r.total || "—"}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                        }`}>{pass ? "Pass" : "Fail"}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                        <div className={`h-full ${barColor(pct)} rounded-full`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 w-7">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination — shown only if > 5 results */}
            {attempts > 5 && <Pagination {...paginationProps} />}
          </>
        )}
      </div>
    </StudentLayout>
  );
}

export default StudentDashboard;
