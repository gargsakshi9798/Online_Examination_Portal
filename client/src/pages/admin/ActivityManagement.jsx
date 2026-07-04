import { useEffect, useState, useCallback } from "react";
import AdminLayout from "../../components/common/AdminLayout";
import {
  getAllActivityLogs,
  getActivitySummary,
  deleteActivityLog,
} from "../../services/adminService";

/* ── helpers ── */
const RISK_STYLES = {
  critical: { badge: "bg-red-100 text-red-800 border border-red-300",    dot: "bg-red-500",    row: "bg-red-50"    },
  high:     { badge: "bg-orange-100 text-orange-800 border border-orange-300", dot: "bg-orange-500", row: "bg-orange-50" },
  medium:   { badge: "bg-yellow-100 text-yellow-800 border border-yellow-300", dot: "bg-yellow-500", row: "bg-yellow-50" },
  low:      { badge: "bg-green-100 text-green-700 border border-green-300",    dot: "bg-green-500",  row: ""            },
};

const VIOLATION_LABELS = {
  tab_switch:        { label: "Tab Switch",        icon: "🔀", color: "text-red-600"    },
  fullscreen_exit:   { label: "Fullscreen Exit",   icon: "⛶",  color: "text-orange-600" },
  network_drop:      { label: "Network Drop",      icon: "📶", color: "text-yellow-600" },
  copy_attempt:      { label: "Copy Attempt",      icon: "📋", color: "text-purple-600" },
  right_click:       { label: "Right Click",       icon: "🖱️", color: "text-blue-600"   },
  keyboard_shortcut: { label: "Shortcut Key",      icon: "⌨️", color: "text-indigo-600" },
  multiple_faces:    { label: "Multiple Faces",    icon: "👥", color: "text-pink-600"   },
  no_face:           { label: "No Face",           icon: "🚫", color: "text-red-700"    },
  face_away:         { label: "Face Away",         icon: "👤", color: "text-slate-600 dark:text-slate-300 dark:text-slate-300"  },
  exam_start:        { label: "Exam Started",      icon: "▶️", color: "text-green-600"  },
  exam_submit:       { label: "Exam Submitted",    icon: "✅", color: "text-green-700"  },
};

const fmt = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      })
    : "—";

/* ── Stat Card ── */
function StatCard({ label, value, color, icon }) {
  return (
    <div className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:border-slate-700 shadow-sm p-4 flex items-center gap-4`}>
      <div className={`w-12 h-12 rounded flex items-center justify-center text-xl shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 dark:text-white">{value ?? "—"}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wide font-medium">{label}</p>
      </div>
    </div>
  );
}

/* ── Violation Timeline (inside detail modal) ── */
function ViolationTimeline({ violations }) {
  if (!violations?.length) return <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm">No violations recorded.</p>;
  return (
    <ol className="relative border-l-2 border-slate-200 dark:border-slate-700 dark:border-slate-600 ml-3 space-y-4 max-h-72 overflow-y-auto pr-2">
      {violations.map((v, i) => {
        const vl = VIOLATION_LABELS[v.type] || { label: v.type, icon: "⚠️", color: "text-slate-600 dark:text-slate-300 dark:text-slate-300" };
        return (
          <li key={i} className="ml-5">
            <span className={`absolute -left-2.5 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px]
              ${v.type === "exam_start" || v.type === "exam_submit" ? "bg-green-400" : "bg-red-400"}`}>
              {i + 1}
            </span>
            <div className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 px-3 py-2 rounded">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${vl.color}`}>{vl.icon} {vl.label}</span>
                <span className="ml-auto text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{fmt(v.timestamp)}</span>
              </div>
              {v.detail && <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{v.detail}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Detail Modal ── */
function DetailModal({ log, onClose, onDelete }) {
  if (!log) return null;
  const rs = RISK_STYLES[log.riskLevel] || RISK_STYLES.low;
  const student = log.userId || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-lg shadow-2xl border-t-4 border-[#1a237e] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#1a237e] px-5 py-3 flex items-center justify-between shrink-0">
          <p className="text-white font-bold text-sm uppercase tracking-wide">Activity Detail</p>
          <button onClick={onClose} className="text-white/70 hover:text-white text-xl leading-none">×</button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Student Info */}
          <div className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 px-4 py-3 flex items-center gap-4">
            <div className="w-10 h-10 bg-[#1a237e] rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
              {(student.name || student.username || "?")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800 dark:text-slate-100 dark:text-white text-sm">{student.name || "—"}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{student.username} · {student.email}</p>
            </div>
            <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${rs.badge}`}>
              {log.riskLevel}
            </span>
          </div>

          {/* Summary grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: "Total Violations", value: log.totalViolations, color: "text-red-600" },
              { label: "Tab Switches",     value: log.tabSwitchCount,      color: "text-orange-600" },
              { label: "Fullscreen Exits", value: log.fullscreenExitCount, color: "text-yellow-600" },
              { label: "Network Drops",    value: log.networkDropCount,     color: "text-blue-600"   },
              { label: "Copy Attempts",    value: log.copyAttemptCount,     color: "text-purple-600" },
              { label: "Shortcuts Blocked",value: log.shortcutCount,        color: "text-indigo-600" },
            ].map((s) => (
              <div key={s.label} className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 px-2 py-3 rounded">
                <p className={`text-xl font-extrabold ${s.color}`}>{s.value ?? 0}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-tight mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300 dark:text-slate-300">
            <div className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 px-3 py-2 rounded">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase font-bold mb-0.5">Exam Started</p>
              <p className="text-slate-600 dark:text-slate-300 dark:text-slate-300">{fmt(log.examStartedAt)}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 px-3 py-2 rounded">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase font-bold mb-0.5">Exam Ended</p>
              <p className="text-slate-600 dark:text-slate-300 dark:text-slate-300">{fmt(log.examEndedAt)}</p>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 dark:text-slate-300 uppercase tracking-wider mb-3">Violation Timeline</p>
            <ViolationTimeline violations={log.violations} />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-700 px-5 py-3 flex items-center justify-between shrink-0">
          <button
            onClick={() => onDelete(log._id)}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-2 transition">
            🗑 Delete Log
          </button>
          <button onClick={onClose}
            className="px-5 py-2 bg-[#1a237e] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#283593] transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ Main Page ══════════════════════════════════════════════════ */
export default function ActivityManagement() {
  const [logs,     setLogs]     = useState([]);
  const [summary,  setSummary]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [selected, setSelected] = useState(null); // for detail modal
  const [search,   setSearch]   = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [deleting, setDeleting] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [logsData, summaryData] = await Promise.all([
        getAllActivityLogs(),
        getActivitySummary(),
      ]);
      setLogs(logsData);
      setSummary(summaryData);
    } catch {
      setError("Failed to load activity logs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this activity log permanently?")) return;
    setDeleting(id);
    try {
      await deleteActivityLog(id);
      setLogs((prev) => prev.filter((l) => l._id !== id));
      setSelected(null);
      // Update summary counts
      setSummary((prev) => prev ? { ...prev, totalSessions: Math.max(0, prev.totalSessions - 1) } : prev);
    } catch {
      alert("Failed to delete log.");
    } finally {
      setDeleting(null);
    }
  };

  // Filter logic
  const filtered = logs.filter((l) => {
    const student = l.userId || {};
    const matchSearch =
      (student.name     || "").toLowerCase().includes(search.toLowerCase()) ||
      (student.username || "").toLowerCase().includes(search.toLowerCase()) ||
      (student.email    || "").toLowerCase().includes(search.toLowerCase());
    const matchRisk = riskFilter === "all" || l.riskLevel === riskFilter;
    return matchSearch && matchRisk;
  });

  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <AdminLayout>
      <div className="space-y-5">

        {/* ── Page Header ── */}
        <div className="bg-[#1a237e] text-white px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-[10px] font-semibold text-blue-300 uppercase tracking-widest">Admin · Proctoring</p>
              <h1 className="text-lg font-extrabold tracking-wide">Activity Management</h1>
              <p className="text-xs text-blue-200 mt-0.5">Monitor student behaviour during examinations</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-blue-200">{today}</span>
              <button
                onClick={fetchData}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold px-3 py-2 transition">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* ── Summary Stats ── */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Sessions"    value={summary.totalSessions}                  icon="📋" color="bg-blue-50 text-blue-600"    />
            <StatCard label="Critical Risk"     value={summary.riskBreakdown?.critical}         icon="🚨" color="bg-red-50 text-red-600"      />
            <StatCard label="High Risk"         value={summary.riskBreakdown?.high}             icon="⚠️" color="bg-orange-50 text-orange-600" />
            <StatCard label="Total Violations"  value={summary.totalViolations}                 icon="🔴" color="bg-purple-50 text-purple-600" />
          </div>
        )}

        {/* ── Risk distribution bar ── */}
        {summary && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:border-slate-700 shadow-sm px-5 py-4">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 dark:text-slate-300 uppercase tracking-wider mb-3">Risk Distribution</p>
            <div className="grid grid-cols-4 gap-3">
              {[
                { key: "critical", label: "Critical", color: "bg-red-500"    },
                { key: "high",     label: "High",     color: "bg-orange-500" },
                { key: "medium",   label: "Medium",   color: "bg-yellow-500" },
                { key: "low",      label: "Low",      color: "bg-green-500"  },
              ].map((r) => {
                const count = summary.riskBreakdown?.[r.key] || 0;
                const pct   = summary.totalSessions ? Math.round((count / summary.totalSessions) * 100) : 0;
                return (
                  <div key={r.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 dark:text-slate-200">{r.label}</span>
                      <span className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className={`h-2 ${r.color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Filters ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:border-slate-700 shadow-sm px-5 py-3 flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Search by name, username, email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-300 dark:border-slate-600 dark:border-slate-600 text-sm px-3 py-2 flex-1 min-w-[200px] focus:outline-none focus:border-[#1a237e] bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
          />
          <div className="flex gap-1.5">
            {["all","critical","high","medium","low"].map((r) => (
              <button
                key={r}
                onClick={() => setRiskFilter(r)}
                className={`text-xs font-semibold px-3 py-2 uppercase border transition ${
                  riskFilter === r
                    ? "bg-[#1a237e] text-white border-[#1a237e]"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 dark:text-slate-300 border-slate-300 dark:border-slate-600 dark:border-slate-600 hover:border-[#1a237e]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 ml-auto">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* ── Table ── */}
        {loading ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:border-slate-700 p-10 text-center rounded-2xl">
            <div className="w-10 h-10 border-4 border-[#1a237e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm">Loading activity logs…</p>
          </div>
        ) : error ? (
          <div className="bg-white border-l-4 border-red-500 p-6 text-center rounded-2xl">
            <p className="text-red-700 font-semibold">{error}</p>
            <button onClick={fetchData} className="mt-3 text-xs text-[#1a237e] font-bold underline">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:border-slate-700 p-12 text-center rounded-2xl">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-slate-600 dark:text-slate-300 dark:text-slate-300 font-semibold">No activity logs found</p>
            <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm mt-1">
              {search || riskFilter !== "all" ? "Try clearing filters." : "No exams have been taken yet."}
            </p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            {/* ── Desktop Table ── */}
            <div className="admin-table-scroll hidden sm:block">
              <table className="admin-table header-navy">
                <thead>
                  <tr>
                    <th className="w-8">#</th>
                    <th>Student</th>
                    <th>Risk</th>
                    <th>Violations</th>
                    <th className="tbl-col-hide-md">Tab Switch</th>
                    <th className="tbl-col-hide-md">Fullscreen</th>
                    <th className="tbl-col-hide-sm">Copy</th>
                    <th className="tbl-col-hide-md">Session Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((log, idx) => {
                    const student = log.userId || {};
                    const rs = RISK_STYLES[log.riskLevel] || RISK_STYLES.low;
                    const rowCls =
                      log.riskLevel === "critical" ? "row-danger" :
                      log.riskLevel === "high"     ? "row-warning" :
                      log.riskLevel === "medium"   ? "row-info" : "";
                    return (
                      <tr key={log._id} className={rowCls}>
                        <td className="text-slate-400 dark:text-slate-500 text-xs w-8">{idx + 1}</td>

                        {/* Student */}
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="tbl-avatar bg-[#1a237e] text-xs">
                              {(student.name || student.username || "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-100 text-xs">{student.name || "—"}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500">{student.username}</p>
                            </div>
                          </div>
                        </td>

                        {/* Risk */}
                        <td>
                          <span className={`tbl-badge ${rs.badge} text-[10px]`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${rs.dot}`} />
                            {log.riskLevel}
                          </span>
                        </td>

                        {/* Violations */}
                        <td className="font-bold text-slate-700 dark:text-slate-200 dark:text-slate-200">{log.totalViolations}</td>

                        {/* Tab switch */}
                        <td className="tbl-col-hide-md">
                          <span className={log.tabSwitchCount > 0 ? "text-red-600 font-bold" : "text-slate-400 dark:text-slate-500 dark:text-slate-500"}>
                            {log.tabSwitchCount}
                          </span>
                        </td>

                        {/* Fullscreen exit */}
                        <td className="tbl-col-hide-md">
                          <span className={log.fullscreenExitCount > 0 ? "text-orange-600 font-bold" : "text-slate-400 dark:text-slate-500 dark:text-slate-500"}>
                            {log.fullscreenExitCount}
                          </span>
                        </td>

                        {/* Copy attempt */}
                        <td className="tbl-col-hide-sm">
                          <span className={log.copyAttemptCount > 0 ? "text-purple-600 font-bold" : "text-slate-400 dark:text-slate-500 dark:text-slate-500"}>
                            {log.copyAttemptCount}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="tbl-col-hide-md text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 whitespace-nowrap">{fmt(log.createdAt)}</td>

                        {/* Actions */}
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => setSelected(log)} className="tbl-text-btn-primary">View</button>
                            <button
                              onClick={() => handleDelete(log._id)}
                              disabled={deleting === log._id}
                              className={`tbl-text-btn-danger ${deleting === log._id ? "opacity-50 cursor-not-allowed" : ""}`}>
                              {deleting === log._id ? "…" : "Del"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Mobile Cards (< sm) ── */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {filtered.map((log) => {
                const student = log.userId || {};
                const rs = RISK_STYLES[log.riskLevel] || RISK_STYLES.low;
                return (
                  <div key={log._id} className={`p-4 hover:bg-slate-50/60 dark:hover:bg-slate-700/60 transition-colors ${rs.row}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="tbl-avatar bg-[#1a237e] text-xs">
                        {(student.name || student.username || "?")[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 dark:text-white text-sm truncate">{student.name || "—"}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{student.username}</p>
                      </div>
                      <span className={`tbl-badge ${rs.badge} text-[10px]`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${rs.dot}`} />
                        {log.riskLevel}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-center mb-3">
                      <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-1.5">
                        <p className="font-bold text-red-600">{log.totalViolations}</p>
                        <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-[10px]">Total</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-1.5">
                        <p className="font-bold text-orange-600">{log.tabSwitchCount}</p>
                        <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-[10px]">Tab Switch</p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-1.5">
                        <p className="font-bold text-purple-600">{log.copyAttemptCount}</p>
                        <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-[10px]">Copy</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setSelected(log)} className="tbl-text-btn-primary flex-1 text-center">View Details</button>
                      <button onClick={() => handleDelete(log._id)} disabled={deleting === log._id} className="tbl-text-btn-danger">
                        {deleting === log._id ? "…" : "Delete"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="admin-table-footer">
              <span>{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <DetailModal log={selected} onClose={() => setSelected(null)} onDelete={handleDelete} />
    </AdminLayout>
  );
}
