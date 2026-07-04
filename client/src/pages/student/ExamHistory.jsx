import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getExamHistory } from "../../services/studentService";
import StudentLayout from "../../components/common/StudentLayout";
import { AuthContext } from "../../context/AuthContext";
import {
  useToast, ToastContainer,
  Spinner,
  SkeletonList,
  EmptyState,
  Pagination, usePagination,
} from "../../components/ui";

/* ── helpers ─────────────────────────────────────────────────────────────── */
const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

const fmtDuration = (secs) => {
  if (!secs) return "—";
  const m = Math.floor(secs / 60), s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const getGrade = (pct) => {
  if (pct >= 90) return { grade: "A+", label: "Outstanding",  color: "text-emerald-700", bg: "bg-emerald-100", bar: "bg-emerald-500" };
  if (pct >= 75) return { grade: "A",  label: "Excellent",    color: "text-blue-700",    bg: "bg-blue-100",    bar: "bg-blue-500"    };
  if (pct >= 60) return { grade: "B",  label: "Good",         color: "text-violet-700",  bg: "bg-violet-100",  bar: "bg-violet-500"  };
  if (pct >= 50) return { grade: "C",  label: "Average",      color: "text-amber-700",   bg: "bg-amber-100",   bar: "bg-amber-500"   };
  return           { grade: "F",  label: "Failed",       color: "text-red-700",     bg: "bg-red-100",     bar: "bg-red-500"     };
};

/* ── Detail Modal ────────────────────────────────────────────────────────── */
function DetailModal({ item, idx, onClose, user }) {
  const total     = item.total || 10;
  const pct       = Math.round((item.score / total) * 100);
  const passed    = pct >= 50;
  const grade     = getGrade(pct);
  const wrong     = item.answered != null ? item.answered - item.score : total - item.score;
  const unat      = item.unattempted != null ? item.unattempted : 0;
  const circ      = 2 * Math.PI * 38;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-lg shadow-2xl rounded-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#1a237e] px-5 py-3 flex items-center justify-between shrink-0">
          <div>
            <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest">Attempt #{idx + 1}</p>
            <p className="text-white font-bold text-sm">Detailed Result View</p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white text-2xl leading-none">×</button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">
          {/* Score ring + info */}
          <div className="flex items-center gap-5 bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <div className="relative shrink-0">
              <svg width="88" height="88" style={{ transform: "rotate(-90deg)" }} viewBox="0 0 88 88">
                <circle cx="44" cy="44" r="38" fill="none" stroke="#e2e8f0" strokeWidth="8"/>
                <circle cx="44" cy="44" r="38" fill="none" stroke={passed ? "#16a34a" : "#dc2626"} strokeWidth="8"
                  strokeLinecap="round" strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - pct / 100)}/>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-slate-800 dark:text-white">{pct}%</span>
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-extrabold ${grade.color}`}>{grade.label}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${grade.bg} ${grade.color}`}>Grade {grade.grade}</span>
              </div>
              <p className={`text-xs font-bold px-3 py-1 rounded-full inline-block mb-2 ${passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {passed ? "✅ PASSED" : "❌ FAILED"}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Score: <strong className="text-slate-800 dark:text-white">{item.score}/{total}</strong></span>
                <span>Percentage: <strong className="text-slate-800 dark:text-white">{pct}%</strong></span>
                <span>Time Taken: <strong className="text-slate-800 dark:text-white">{fmtDuration(item.timeTaken)}</strong></span>
                <span>Attempt: <strong className="text-slate-800 dark:text-white">#{idx + 1}</strong></span>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Attempt Date & Time</p>
            </div>
            <div className="px-4 py-3 grid grid-cols-2 gap-3 text-sm bg-white dark:bg-slate-800">
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold mb-0.5">Date</p>
                <p className="font-semibold text-slate-800 dark:text-white">{fmtDate(item.examDate || item.createdAt)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold mb-0.5">Time</p>
                <p className="font-semibold text-slate-800 dark:text-white">{fmtTime(item.examDate || item.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
              <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Answer Breakdown</p>
            </div>
            <div className="px-4 py-3 space-y-3 bg-white dark:bg-slate-800">
              {[
                { label: "Correct",     val: item.score, total, color: "bg-emerald-500", text: "text-emerald-700" },
                { label: "Wrong",       val: wrong,      total, color: "bg-red-400",     text: "text-red-600"     },
                { label: "Unattempted", val: unat,       total, color: "bg-amber-400",   text: "text-amber-700"   },
              ].map((r) => (
                <div key={r.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{r.label}</span>
                    <span className={`font-bold ${r.text}`}>{r.val} / {r.total}</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full ${r.color} rounded-full transition-all duration-700`}
                      style={{ width: `${r.total > 0 ? (r.val / r.total) * 100 : 0}%` }}/>
                  </div>
                </div>
              ))}
              {/* Stacked bar */}
              <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex mt-1">
                <div className="h-full bg-emerald-500" style={{ width: `${(item.score/total)*100}%` }}/>
                <div className="h-full bg-red-400"     style={{ width: `${(wrong/total)*100}%` }}/>
                <div className="h-full bg-amber-400"   style={{ width: `${(unat/total)*100}%` }}/>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 dark:border-slate-700 px-5 py-3 bg-white dark:bg-slate-800">
          <button onClick={onClose}
            className="w-full py-2.5 bg-[#1a237e] hover:bg-[#283593] text-white text-sm font-bold rounded-xl transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── PDF Export helper — pure browser, no library needed ─────────────────── */
function buildPrintHTML(history, user) {
  const rows = history.map((item, i) => {
    const total = item.total || 10;
    const pct   = Math.round((item.score / total) * 100);
    const g     = getGrade(pct);
    return `<tr style="border-bottom:1px solid #e2e8f0;">
      <td style="padding:8px 12px;text-align:center;">${i + 1}</td>
      <td style="padding:8px 12px;">${fmtDate(item.examDate || item.createdAt)}</td>
      <td style="padding:8px 12px;">${fmtTime(item.examDate || item.createdAt)}</td>
      <td style="padding:8px 12px;text-align:center;font-weight:700;">${item.score}/${total}</td>
      <td style="padding:8px 12px;text-align:center;font-weight:700;">${pct}%</td>
      <td style="padding:8px 12px;text-align:center;font-weight:700;">${g.grade}</td>
      <td style="padding:8px 12px;text-align:center;">
        <span style="padding:2px 10px;border-radius:999px;font-size:11px;font-weight:700;
          background:${pct>=50?"#dcfce7":"#fee2e2"};color:${pct>=50?"#15803d":"#dc2626"}">
          ${pct >= 50 ? "PASS" : "FAIL"}
        </span>
      </td>
      <td style="padding:8px 12px;text-align:center;">${fmtDuration(item.timeTaken)}</td>
    </tr>`;
  }).join("");

  const best = history.length ? Math.max(...history.map(r => r.score)) : 0;
  const tot  = history.length ? history[0].total || 10 : 10;
  const avg  = history.length ? (history.reduce((s,r)=>s+r.score,0)/history.length).toFixed(1) : 0;
  const pass = history.filter(r => Math.round((r.score/(r.total||10))*100) >= 50).length;

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <title>Exam History — ${user?.name || user?.username}</title>
  <style>
    body{font-family:Arial,sans-serif;margin:0;padding:24px;background:#fff;color:#1e293b}
    h1{font-size:20px;margin:0}p{margin:0;font-size:12px}
    table{width:100%;border-collapse:collapse;margin-top:16px}
    thead tr{background:#1a237e;color:#fff}
    th{padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.08em}
    tbody tr:nth-child(even){background:#f8fafc}
    .stat{display:inline-block;padding:8px 20px;border:1px solid #e2e8f0;border-radius:8px;margin-right:12px;text-align:center}
    .stat b{display:block;font-size:22px;color:#1a237e}
    .stat small{font-size:11px;color:#64748b}
    footer{margin-top:24px;font-size:10px;color:#94a3b8;text-align:center;border-top:1px solid #e2e8f0;padding-top:12px}
  </style></head><body>
  <div style="background:#1a237e;color:#fff;padding:16px 20px;margin-bottom:16px">
    <h1>Exam History Report</h1>
    <p>Candidate: <b>${user?.name || user?.username || "—"}</b> &nbsp;|&nbsp; Username: @${user?.username || "—"}
    &nbsp;|&nbsp; Generated: ${new Date().toLocaleString("en-IN")}</p>
  </div>
  <div style="margin-bottom:16px">
    <div class="stat"><b>${history.length}</b><small>Total Attempts</small></div>
    <div class="stat"><b>${best}/${tot}</b><small>Best Score</small></div>
    <div class="stat"><b>${avg}</b><small>Avg Score</small></div>
    <div class="stat"><b>${pass}</b><small>Exams Passed</small></div>
  </div>
  <table><thead><tr>
    <th>#</th><th>Date</th><th>Time</th><th>Score</th><th>Percentage</th><th>Grade</th><th>Status</th><th>Duration</th>
  </tr></thead><tbody>${rows}</tbody></table>
  <footer>© 2026 WisdomQuantums Solution Pvt. Ltd. | This is a system-generated report.</footer>
  </body></html>`;
}

function exportPDF(history, user, showToast) {
  try {
    const html  = buildPrintHTML(history, user);
    const blob  = new Blob([html], { type: "text/html" });
    const url   = URL.createObjectURL(blob);
    const win   = window.open(url, "_blank", "width=900,height=700");
    if (!win) { showToast("Popup blocked. Please allow popups.", "warning"); return; }
    win.onload = () => {
      setTimeout(() => {
        win.print();
        URL.revokeObjectURL(url);
      }, 400);
    };
    showToast("PDF print dialog opened.", "success");
  } catch {
    showToast("Export failed. Please try again.", "error");
  }
}

/* ══ Main ExamHistory Page ══════════════════════════════════════════════════ */
function ExamHistory() {
  const navigate                    = useNavigate();
  const { user }                    = useContext(AuthContext);
  const { toasts, showToast, dismiss } = useToast();
  const toastShown                  = useRef(false);

  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("all");   // all | pass | fail
  const [selected, setSelected] = useState(null);    // item for detail modal
  const [exporting, setExporting] = useState(false);

  /* ── Fetch history ─────────────────────────────────────────────────────── */
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getExamHistory();
        setHistory(data);
        if (data.length > 0 && !toastShown.current) {
          toastShown.current = true;
          showToast(`${data.length} attempt${data.length > 1 ? "s" : ""} loaded.`, "success");
        }
      } catch (err) {
        const msg = !navigator.onLine
          ? "No internet connection. Check your network and retry."
          : err?.response?.data?.message || "Failed to load exam history.";
        showToast(msg, "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []); // eslint-disable-line

  /* ── Derived stats ─────────────────────────────────────────────────────── */
  const total    = history.length;
  const bestScore = total ? Math.max(...history.map(r => r.score)) : null;
  const bestTotal = total ? (history.find(r => r.score === bestScore)?.total || 10) : 10;
  const avgScore  = total ? (history.reduce((s,r) => s + r.score, 0) / total).toFixed(1) : null;
  const passCount = history.filter(r => Math.round((r.score / (r.total || 10)) * 100) >= 50).length;
  const avgPct    = total ? Math.round(history.reduce((s,r) => s + Math.round((r.score/(r.total||10))*100), 0) / total) : 0;

  /* ── Filtered list ─────────────────────────────────────────────────────── */
  const filtered = history.filter(r => {
    const pct = Math.round((r.score / (r.total || 10)) * 100);
    if (filter === "pass") return pct >= 50;
    if (filter === "fail") return pct < 50;
    return true;
  });

  /* ── Pagination on filtered list ──────────────────────────────────────── */
  const { paginated, paginationProps } = usePagination(filtered, 8);

  /* ── Export PDF ────────────────────────────────────────────────────────── */
  const handleExport = () => {
    if (!history.length) { showToast("No history to export.", "warning"); return; }
    setExporting(true);
    setTimeout(() => {
      exportPDF(history, user, showToast);
      setExporting(false);
    }, 100);
  };

  /* ── Trend sparkline data (last 8 attempts) ────────────────────────────── */
  const spark = [...history].reverse().slice(-8).map(r => Math.round((r.score / (r.total || 10)) * 100));
  const sparkMax = Math.max(...spark, 1);

  return (
    <StudentLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />
      {selected && (
        <DetailModal
          item={selected}
          idx={history.indexOf(selected)}
          onClose={() => setSelected(null)}
          user={user}
        />
      )}

      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Exam History</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            {total > 0 ? `${total} attempt${total > 1 ? "s" : ""} · ${passCount} passed` : "Track your performance over time"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Export PDF */}
          {history.length > 0 && (
            <button onClick={handleExport} disabled={exporting}
              className="flex items-center gap-2 bg-white dark:bg-slate-700 border-2 border-[#1a237e] dark:border-indigo-400 text-[#1a237e] dark:text-indigo-300 hover:bg-[#e8eaf6] dark:hover:bg-slate-600 px-4 py-2.5 rounded-xl text-sm font-semibold transition disabled:opacity-50">
              {exporting ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              )}
              Export PDF
            </button>
          )}
          <button onClick={() => navigate("/student/exam-instructions")}
            className="flex items-center gap-2 bg-[#1a237e] hover:bg-[#283593] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            Take New Exam
          </button>
        </div>
      </div>

      {/* ── Stats Cards ──────────────────────────────────────────────────── */}
      {!loading && history.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          {[
            { label: "Total Attempts", value: total,                     icon: "📊", color: "text-blue-600",    bg: "bg-blue-50 dark:bg-blue-900/30"    },
            { label: "Best Score",     value: `${bestScore}/${bestTotal}`, icon: "🏆", color: "text-yellow-600 dark:text-yellow-400", bg: "bg-yellow-50 dark:bg-yellow-900/30"  },
            { label: "Average Score",  value: avgScore ?? "—",            icon: "📈", color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-900/30"  },
            { label: "Exams Passed",   value: passCount,                  icon: "✅", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
            { label: "Avg Percentage", value: `${avgPct}%`,               icon: "🎯", color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-900/30"  },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
              <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center text-xl shrink-0`}>
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Trend Sparkline ──────────────────────────────────────────────── */}
      {!loading && spark.length >= 2 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm px-5 py-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Score Trend (last {spark.length} attempts)</p>
            <span className="text-xs text-slate-400 dark:text-slate-500">Latest →</span>
          </div>
          <div className="flex items-end gap-1 h-12">
            {spark.map((pct, i) => {
              const h = Math.max(4, Math.round((pct / sparkMax) * 48));
              const clr = pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : "bg-red-400";
              return (
                <div key={i} title={`${pct}%`} className="flex-1 flex flex-col items-center gap-0.5">
                  <div className={`w-full rounded-t-sm ${clr} transition-all duration-500`} style={{ height: h }}/>
                  <span className="text-[8px] text-slate-400 dark:text-slate-500">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Table Card ───────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {/* Filter + count bar */}
        {!loading && history.length > 0 && (
          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-100 dark:border-slate-700 flex-wrap">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">Filter:</p>
            {[
              { key: "all",  label: "All",    count: history.length },
              { key: "pass", label: "Passed", count: passCount },
              { key: "fail", label: "Failed", count: history.length - passCount },
            ].map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  filter === f.key
                    ? "bg-[#1a237e] text-white"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}>
                {f.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  filter === f.key
                    ? "bg-white/20 text-white"
                    : "bg-white dark:bg-slate-600 text-slate-500 dark:text-slate-300"
                }`}>{f.count}</span>
              </button>
            ))}
            <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
          </div>
        )}

        {/* ── Loading — SkeletonList ── */}
        {loading ? (
          <SkeletonList rows={6} />

        /* ── Empty: no history at all ── */
        ) : history.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No exam history yet"
            description="You haven't taken any exams. Start your first exam to track your progress."
            action={{ label: "Start First Exam", onClick: () => navigate("/student/exam-instructions") }}
          />

        /* ── Empty: filtered, no match ── */
        ) : filtered.length === 0 ? (
          <EmptyState
            variant="search"
            description={`No ${filter === "pass" ? "passed" : "failed"} exams found.`}
            action={{ label: "Show All", onClick: () => setFilter("all") }}
          />

        /* ── Table ── */
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#1a237e] text-white text-left text-xs uppercase tracking-wider">
                    <th className="px-5 py-3.5 font-semibold">#</th>
                    <th className="px-5 py-3.5 font-semibold">Date</th>
                    <th className="px-5 py-3.5 font-semibold">Time</th>
                    <th className="px-5 py-3.5 font-semibold">Score</th>
                    <th className="px-5 py-3.5 font-semibold w-36">Percentage</th>
                    <th className="px-5 py-3.5 font-semibold">Grade</th>
                    <th className="px-5 py-3.5 font-semibold text-center">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Duration</th>
                    <th className="px-5 py-3.5 font-semibold text-center">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {paginated.map((item, i) => {
                    const tot  = item.total || 10;
                    const pct  = Math.round((item.score / tot) * 100);
                    const g    = getGrade(pct);
                    const pass = pct >= 50;
                    const rowN = (paginationProps.page - 1) * 8 + i + 1;
                    return (
                      <tr key={item._id}
                        className={`hover:bg-indigo-50/60 dark:hover:bg-indigo-900/20 transition-colors animate-fade-in cursor-pointer ${
                          i % 2 !== 0 ? "bg-slate-50/50 dark:bg-slate-900/30" : ""
                        }`}
                        onClick={() => setSelected(item)}>
                        <td className="px-5 py-3.5 text-slate-400 dark:text-slate-500 text-xs font-medium">{rowN}</td>
                        <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200 text-xs font-medium whitespace-nowrap">
                          {fmtDate(item.examDate || item.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">
                          {fmtTime(item.examDate || item.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`text-sm font-bold px-2.5 py-1 rounded-lg ${g.bg} ${g.color}`}>
                            {item.score}/{tot}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 w-36">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                              <div className={`h-2 rounded-full ${g.bar} transition-all duration-700`}
                                style={{ width: `${pct}%` }}/>
                            </div>
                            <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold w-8">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${g.bg} ${g.color}`}>
                            {g.grade}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                            pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                          }`}>
                            {pass ? "✓ Pass" : "✗ Fail"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {fmtDuration(item.timeTaken)}
                        </td>
                        <td className="px-5 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => setSelected(item)}
                            className="text-xs font-semibold text-[#1a237e] dark:text-indigo-400 border border-[#1a237e]/30 dark:border-indigo-400/40 hover:bg-[#e8eaf6] dark:hover:bg-indigo-900/30 px-3 py-1.5 rounded-lg transition">
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {paginated.map((item) => {
                const tot  = item.total || 10;
                const pct  = Math.round((item.score / tot) * 100);
                const g    = getGrade(pct);
                const pass = pct >= 50;
                return (
                  <div key={item._id}
                    className="p-4 hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 transition-colors active:bg-indigo-50 dark:active:bg-indigo-900/30"
                    onClick={() => setSelected(item)}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{fmtDate(item.examDate || item.createdAt)}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{fmtTime(item.examDate || item.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${g.bg} ${g.color}`}>{g.grade}</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${pass ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                          {pass ? "Pass" : "Fail"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className={`text-sm font-bold ${g.color}`}>{item.score}/{tot}</span>
                      <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                        <div className={`h-2 rounded-full ${g.bar}`} style={{ width: `${pct}%` }}/>
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{pct}%</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">⏱ {fmtDuration(item.timeTaken)}</span>
                      <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold">Tap to view details →</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Pagination ── */}
            <Pagination {...paginationProps} />
          </>
        )}

        {/* Footer summary */}
        {!loading && history.length > 0 && (
          <div className="border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 px-5 py-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>Total: <strong className="text-slate-700 dark:text-slate-200">{history.length}</strong></span>
            <span>Passed: <strong className="text-emerald-700">{passCount}</strong></span>
            <span>Failed: <strong className="text-red-600">{history.length - passCount}</strong></span>
            <span>Avg: <strong className="text-[#1a237e] dark:text-indigo-400">{avgPct}%</strong></span>
            <span className="ml-auto">
              Showing: <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong> of <strong>{history.length}</strong>
            </span>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export default ExamHistory;
