import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { getExamHistory } from "../../services/studentService";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";
import { Pagination, usePagination } from "../../components/ui";

/* ── helpers ── */
const pct = (score, total) => (total > 0 ? Math.round((score / total) * 100) : 0);

const gradeInfo = (p) => {
  if (p >= 90) return { grade: "A+", label: "Outstanding",  color: "#7c3aed", light: "#ede9fe", bar: "from-violet-500 to-purple-600" };
  if (p >= 75) return { grade: "A",  label: "Excellent",    color: "#059669", light: "#d1fae5", bar: "from-emerald-500 to-green-600" };
  if (p >= 60) return { grade: "B",  label: "Good",         color: "#2563eb", light: "#dbeafe", bar: "from-blue-500 to-indigo-600" };
  if (p >= 50) return { grade: "C",  label: "Average",      color: "#d97706", light: "#fef3c7", bar: "from-amber-400 to-yellow-500" };
  return         { grade: "F",  label: "Needs Improvement", color: "#dc2626", light: "#fee2e2", bar: "from-red-500 to-rose-600" };
};

/* ── Circular ring ── */
function Ring({ value, max, size = 120, stroke = 10, color = "#6366f1", label, sub }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = Math.min((value / max) * circ, circ);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition: "stroke-dasharray 1.2s ease" }}
        />
      </svg>
      <div className="text-center -mt-1">
        <p className="text-2xl font-extrabold" style={{ color }}>{label}</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{sub}</p>
      </div>
    </div>
  );
}

/* ── Mini bar for history rows ── */
function Bar({ pct: p }) {
  const color = p >= 75 ? "#10b981" : p >= 50 ? "#f59e0b" : "#ef4444";
  return (
    <div className="flex items-center gap-2 w-32">
      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p}%`, background: color }} />
      </div>
      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium w-8 text-right">{p}%</span>
    </div>
  );
}

/* ════ Main Component ════ */
export default function ScoreAnalyzer() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getExamHistory()
      .then(setHistory)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  /* ── derived stats ── */
  const total = history.length;
  const passed = history.filter((r) => pct(r.score, r.total || 10) >= 50).length;
  const failed = total - passed;
  const scores = history.map((r) => pct(r.score, r.total || 10));
  const avgPct = total ? Math.round(scores.reduce((a, b) => a + b, 0) / total) : 0;
  const bestPct = total ? Math.max(...scores) : 0;
  const worstPct = total ? Math.min(...scores) : 0;
  const trend = scores.slice(-5); // last 5 for sparkline
  const passRate = total ? Math.round((passed / total) * 100) : 0;

  /* ── streak ── */
  let streak = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (pct(history[i].score, history[i].total || 10) >= 50) streak++;
    else break;
  }

  /* ── improvement ── */
  const improvement =
    history.length >= 2
      ? pct(history[history.length - 1].score, history[history.length - 1].total || 10) -
        pct(history[0].score, history[0].total || 10)
      : null;

  const gi = gradeInfo(avgPct);

  /* ── sparkline ── */
  const SparkLine = ({ data }) => {
    if (!data || data.length < 2) return null;
    const w = 160, h = 50, pad = 6;
    const min = Math.min(...data), max = Math.max(...data);
    const range = max - min || 1;
    const pts = data.map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (w - 2 * pad);
      const y = h - pad - ((v - min) / range) * (h - 2 * pad);
      return `${x},${y}`;
    });
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <defs>
          <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <polyline points={pts.join(" ")} fill="none" stroke="url(#sg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((v, i) => {
          const x = pad + (i / (data.length - 1)) * (w - 2 * pad);
          const y = h - pad - ((v - min) / range) * (h - 2 * pad);
          return <circle key={i} cx={x} cy={y} r="3.5" fill="white" stroke="#6366f1" strokeWidth="2" />;
        })}
      </svg>
    );
  };

  /* ── eligible for cert ── */
  const eligibleExams = history.filter((r) => pct(r.score, r.total || 10) >= 50);

  /* ── pagination for attempt log ── */
  const { paginated: pagedHistory, paginationProps } = usePagination(history, 8);

  return (
    <StudentLayout>
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </span>
            Score Analyzer
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">Deep insights into your examination performance</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate("/student/exam-instructions")}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-indigo-100 flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Take Exam
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 dark:text-slate-500 text-sm">Analyzing your performance…</p>
        </div>
      ) : total === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-16 text-center">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10" />
            </svg>
          </div>
          <p className="text-slate-700 dark:text-white font-bold text-lg">No Data Yet</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1 max-w-xs mx-auto">
            Appear in at least one exam to unlock your full score analysis.
          </p>
          <button
            onClick={() => navigate("/student/exam-instructions")}
            className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            Start First Exam
          </button>
        </div>
      ) : (
        <div className="space-y-5">

          {/* ── Row 1: Overview rings + Grade ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Central Grade Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col items-center justify-center gap-3">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Overall Grade</p>
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl font-extrabold shadow-xl"
                style={{ background: gi.light, color: gi.color }}
              >
                {gi.grade}
              </div>
              <div className="text-center">
                <p className="font-bold text-slate-800 dark:text-white">{gi.label}</p>
                <p className="text-sm text-slate-400 dark:text-slate-500">{avgPct}% average</p>
              </div>
              <div className={`w-full h-2 rounded-full bg-gradient-to-r ${gi.bar} opacity-70`} />
            </div>

            {/* Rings */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-5">Performance Metrics</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Ring value={avgPct} max={100} color="#6366f1" label={`${avgPct}%`} sub="Average" />
                <Ring value={bestPct} max={100} color="#10b981" label={`${bestPct}%`} sub="Best" />
                <Ring value={passRate} max={100} color="#f59e0b" label={`${passRate}%`} sub="Pass Rate" />
                <Ring value={streak} max={Math.max(streak, total)} size={120} color="#8b5cf6" label={streak} sub="Win Streak" />
              </div>
            </div>
          </div>

          {/* ── Row 2: Stats Cards ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Attempts", value: total,   icon: "📊", color: "text-blue-600",    bg: "bg-blue-50 dark:bg-blue-900/30"    },
              { label: "Passed",         value: passed,  icon: "✅", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
              { label: "Failed",         value: failed,  icon: "❌", color: "text-red-500",     bg: "bg-red-50 dark:bg-red-900/30"      },
              {
                label: "Improvement",
                value: improvement === null ? "—" : improvement >= 0 ? `+${improvement}%` : `${improvement}%`,
                icon: improvement >= 0 ? "📈" : "📉",
                color: improvement >= 0 ? "text-emerald-600" : "text-red-500",
                bg: improvement >= 0 ? "bg-emerald-50 dark:bg-emerald-900/30" : "bg-red-50 dark:bg-red-900/30",
              },
            ].map((s) => (
              <div key={s.label} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center text-xl shrink-0`}>
                  {s.icon}
                </div>
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Row 3: Sparkline + Score Distribution ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Trend Sparkline */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-white">Recent Trend</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Last {Math.min(5, total)} exams</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  improvement >= 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                }`}>
                  {improvement === null ? "—" : improvement >= 0 ? `↑ Improving` : `↓ Declining`}
                </span>
              </div>
              <div className="flex justify-center py-2">
                <SparkLine data={trend} />
              </div>
              <div className="flex justify-between mt-3 text-xs text-slate-400 dark:text-slate-500">
                {trend.map((v, i) => (
                  <span key={i} className="font-medium">{v}%</span>
                ))}
              </div>
            </div>

            {/* Score distribution bars */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
              <p className="text-sm font-bold text-slate-700 dark:text-white mb-4">Score Distribution</p>
              <div className="space-y-3">
                {[
                  { label: "90–100%", range: [90, 100], color: "#7c3aed" },
                  { label: "75–89%",  range: [75, 89],  color: "#10b981" },
                  { label: "60–74%",  range: [60, 74],  color: "#3b82f6" },
                  { label: "50–59%",  range: [50, 59],  color: "#f59e0b" },
                  { label: "0–49%",   range: [0,  49],  color: "#ef4444" },
                ].map((band) => {
                  const count = scores.filter((s) => s >= band.range[0] && s <= band.range[1]).length;
                  const w = total > 0 ? (count / total) * 100 : 0;
                  return (
                    <div key={band.label} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-medium w-16 shrink-0">{band.label}</span>
                      <div className="flex-1 h-5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                          style={{ width: `${w}%`, background: band.color, minWidth: count > 0 ? "32px" : "0" }}
                        >
                          {count > 0 && <span className="text-[10px] font-bold text-white">{count}</span>}
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 dark:text-slate-500 w-5 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Row 4: Best / Worst ── */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { label: "Best Performance", val: bestPct, color: "#10b981", bg: "from-emerald-50 to-green-50", border: "border-emerald-200", icon: "🏆" },
              { label: "Worst Performance", val: worstPct, color: "#ef4444", bg: "from-red-50 to-rose-50", border: "border-red-200", icon: "⚠️" },
              { label: "Latest Score", val: scores[scores.length - 1] ?? 0, color: "#6366f1", bg: "from-indigo-50 to-purple-50", border: "border-indigo-200", icon: "🎯" },
            ].map((card) => (
              <div key={card.label} className={`bg-gradient-to-br ${card.bg} border ${card.border} rounded-2xl p-5 flex items-center gap-4`}>
                <div className="text-3xl">{card.icon}</div>
                <div>
                  <p className="text-3xl font-extrabold" style={{ color: card.color }}>{card.val}%</p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Row 5: History Table ── */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-700 dark:text-white">Attempt Log</p>
              <span className="text-xs text-slate-400 dark:text-slate-500">{total} total attempts</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-left">
                    {["#", "Score", "Progress", "Grade", "Status", "Date", "Certificate"].map((h) => (
                      <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {pagedHistory.map((item, i) => {
                    const t = item.total || 10;
                    const p = pct(item.score, t);
                    const g = gradeInfo(p);
                    const isPassing = p >= 50;
                    const rowN = (paginationProps.page - 1) * 8 + i + 1;
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/40 transition-colors">
                        <td className="px-5 py-3.5 text-slate-400 dark:text-slate-500 font-medium">{rowN}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-800 dark:text-white">{item.score}/{t}</td>
                        <td className="px-5 py-3.5"><Bar pct={p} /></td>
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-extrabold px-2 py-0.5 rounded" style={{ background: g.light, color: g.color }}>
                            {g.grade}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            isPassing ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                          }`}>
                            {isPassing ? "Pass" : "Fail"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-xs">
                          {new Date(item.examDate || item.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit", month: "short", year: "numeric",
                          })}
                        </td>
                        <td className="px-5 py-3.5">
                          {isPassing ? (
                            <button
                              onClick={() => navigate("/student/certificate", { state: { result: item } })}
                              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 px-3 py-1.5 rounded-lg"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                              </svg>
                              Get Certificate
                            </button>
                          ) : (
                            <span className="text-xs text-slate-300 dark:text-slate-600 italic">Not eligible</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div className="border-t border-slate-100 dark:border-slate-700">
              <Pagination {...paginationProps} />
            </div>
          </div>

          {/* ── Certificate CTA ── */}
          {eligibleExams.length > 0 && (
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl shadow-indigo-200">
              <div className="text-white">
                <p className="text-lg font-bold">🎓 You're eligible for {eligibleExams.length} certificate{eligibleExams.length > 1 ? "s" : ""}!</p>
                <p className="text-indigo-200 text-sm mt-0.5">Download your achievement certificate for any passed exam.</p>
              </div>
              <button
                onClick={() => navigate("/student/certificate", {
                  state: { result: eligibleExams[eligibleExams.length - 1] },
                })}
                className="shrink-0 bg-white text-indigo-700 hover:bg-indigo-50 font-bold px-6 py-3 rounded-xl text-sm transition shadow-lg"
              >
                Get Latest Certificate →
              </button>
            </div>
          )}

        </div>
      )}
    </StudentLayout>
  );
}
