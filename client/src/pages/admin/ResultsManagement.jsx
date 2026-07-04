import { useEffect, useState } from "react";
import { getAllResults } from "../../services/adminService";
import AdminLayout from "../../components/common/AdminLayout";
import { useToast, ToastContainer, SkeletonTable, EmptyState, Pagination, usePagination } from "../../components/ui";

const SCORE_FILTERS = ["All", "Pass (≥5)", "Fail (<5)"];

function getBadge(score) {
  if (score >= 8) return { label: "Excellent", cls: "bg-emerald-100 text-emerald-700" };
  if (score >= 6) return { label: "Good", cls: "bg-blue-100 text-blue-700" };
  if (score >= 5) return { label: "Average", cls: "bg-amber-100 text-amber-700" };
  return { label: "Poor", cls: "bg-red-100 text-red-700" };
}

function ScoreBar({ score, max = 10 }) {
  const pct = Math.min((score / max) * 100, 100);
  const color = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-blue-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
              <span className="text-xs font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 w-8 text-right">{score}</span>
    </div>
  );
}

function ResultsManagement() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("All");
  const [sortBy, setSortBy] = useState("date-desc");
  const [viewResult, setViewResult] = useState(null);

  const { toasts, showToast, dismiss } = useToast();

  useEffect(() => {
    getAllResults()
      .then(setResults)
      .catch(() => showToast("Failed to load results.", "error"))
      .finally(() => setLoading(false));
  }, []);

  const tabFiltered = results.filter((r) => {
    if (scoreFilter === "Pass (≥5)") return r.score >= 5;
    if (scoreFilter === "Fail (<5)") return r.score < 5;
    return true;
  });

  const searched = tabFiltered.filter((r) =>
    (r.userId?.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (r.userId?.username || "").toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...searched].sort((a, b) => {
    if (sortBy === "score-desc") return b.score - a.score;
    if (sortBy === "score-asc") return a.score - b.score;
    if (sortBy === "date-asc") return new Date(a.examDate || a.createdAt) - new Date(b.examDate || b.createdAt);
    return new Date(b.examDate || b.createdAt) - new Date(a.examDate || a.createdAt);
  });

  const { paginated, paginationProps } = usePagination(sorted, 10);

  const avgScore = results.length > 0
    ? (results.reduce((s, r) => s + r.score, 0) / results.length).toFixed(1)
    : 0;
  const passCount = results.filter((r) => r.score >= 5).length;
  const failCount = results.length - passCount;
  const highScore = results.length > 0 ? Math.max(...results.map((r) => r.score)) : 0;

  return (
    <AdminLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />
      {/* View Modal */}
      {viewResult && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setViewResult(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800 dark:text-slate-100 dark:text-white text-lg">Result Details</h2>
              <button onClick={() => setViewResult(null)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 dark:hover:bg-slate-700 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-center mb-5 pb-5 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-2 shadow">
                {(viewResult.userId?.name || viewResult.userId?.username || "?")[0].toUpperCase()}
              </div>
              <p className="font-bold text-gray-800 dark:text-slate-100 dark:text-white">{viewResult.userId?.name || "—"}</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{viewResult.userId?.username}</p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Score</span>
                <span className="font-bold text-2xl text-blue-600">{viewResult.score}</span>
              </div>
              <ScoreBar score={viewResult.score} />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Grade</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getBadge(viewResult.score).cls}`}>
                  {getBadge(viewResult.score).label}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Status</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${viewResult.score >= 5 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                  {viewResult.score >= 5 ? "Passed" : "Failed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Date</span>
                <span className="text-sm font-medium text-gray-700 dark:text-slate-200 dark:text-slate-200">
                  {new Date(viewResult.examDate || viewResult.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Answers</span>
                <span className="text-sm font-medium text-gray-700 dark:text-slate-200 dark:text-slate-200">{viewResult.answers?.length || 0} submitted</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Results Management</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">View and analyse all student exam submissions</p>
        </div>
        <span className="bg-violet-50 text-violet-700 text-sm font-semibold px-4 py-1.5 rounded-full border border-violet-100 self-start">
          {results.length} Submissions
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Exams", value: results.length, color: "text-blue-600", bg: "bg-blue-50", icon: "📋" },
          { label: "Passed", value: passCount, color: "text-emerald-600", bg: "bg-emerald-50", icon: "✅" },
          { label: "Failed", value: failCount, color: "text-red-500", bg: "bg-red-50", icon: "❌" },
          { label: "Avg Score", value: avgScore, color: "text-violet-600", bg: "bg-violet-50", icon: "⭐" },
        ].map((s) => (
          <div key={s.label} className={`${s.bg} rounded-xl px-4 py-3.5 flex items-center gap-3`}>
            <span className="text-2xl">{s.icon}</span>
            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{loading ? "—" : s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pass / Fail Progress Bar */}
      {!loading && results.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 dark:border-slate-700 px-5 py-4 mb-5">
          <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-1.5">
            <span>Pass Rate</span>
            <span className="font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200">{((passCount / results.length) * 100).toFixed(1)}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
            <div className="h-full bg-emerald-500 rounded-l-full transition-all" style={{ width: `${(passCount / results.length) * 100}%` }} />
            <div className="h-full bg-red-400 flex-1 rounded-r-full" />
          </div>
          <div className="flex justify-between text-xs mt-1">
            <span className="text-emerald-600 font-medium">{passCount} passed</span>
            <span className="text-red-500 font-medium">{failCount} failed</span>
          </div>
        </div>
      )}

      {/* Table Card */}
      <div className="admin-table-wrapper">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700">
          <div className="flex gap-1 bg-gray-100 dark:bg-slate-700 rounded-lg p-1">
            {SCORE_FILTERS.map((f) => (
              <button key={f} onClick={() => setScoreFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${scoreFilter === f ? "bg-white dark:bg-slate-600 shadow text-gray-800 dark:text-slate-100 dark:text-white" : "text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-700 dark:text-slate-200 dark:hover:text-slate-200"}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input type="text" placeholder="Search student..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white" />
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-gray-600 dark:text-slate-300 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700">
              <option value="date-desc">Latest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="score-desc">Highest Score</option>
              <option value="score-asc">Lowest Score</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <SkeletonTable rows={8} cols={8} />
        ) : sorted.length === 0 ? (
          <EmptyState variant={search || scoreFilter !== "All" ? "search" : "results"} compact />
        ) : (
          <>
            {/* ── Desktop Table ── */}
            <div className="admin-table-scroll hidden sm:block">
              <table className="admin-table header-slate">
                <thead>
                  <tr>
                    <th className="w-10">#</th>
                    <th>Student</th>
                    <th>Score</th>
                    <th className="tbl-col-hide-md w-36">Progress</th>
                    <th className="tbl-col-hide-sm">Grade</th>
                    <th>Status</th>
                    <th className="tbl-col-hide-md">Date</th>
                    <th className="text-center">View</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((r, i) => {
                    const badge = getBadge(r.score);
                    const passed = r.score >= 5;
                    return (
                      <tr key={r._id} className={passed ? "" : "row-danger"}>
                        <td className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs w-10">{(paginationProps.page - 1) * 10 + i + 1}</td>

                        {/* Student */}
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="tbl-avatar bg-gradient-to-br from-violet-400 to-violet-600 text-xs">
                              {(r.userId?.name || r.userId?.username || "?")[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 dark:text-slate-100 dark:text-white text-sm">{r.userId?.name || "—"}</p>
                              <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{r.userId?.username || "—"}</p>
                            </div>
                          </div>
                        </td>

                        {/* Score */}
                        <td className="font-bold text-xl text-gray-800 dark:text-slate-100 dark:text-white">{r.score}</td>

                        {/* Progress bar */}
                        <td className="tbl-col-hide-md w-36"><ScoreBar score={r.score} /></td>

                        {/* Grade */}
                        <td className="tbl-col-hide-sm">
                          <span className={`tbl-badge ${badge.cls}`}>{badge.label}</span>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`tbl-badge ${passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${passed ? "bg-emerald-500" : "bg-red-500"}`} />
                            {passed ? "Passed" : "Failed"}
                          </span>
                        </td>

                        {/* Date */}
                        <td className="tbl-col-hide-md text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs whitespace-nowrap">
                          {new Date(r.examDate || r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        </td>

                        {/* View */}
                        <td className="text-center">
                          <button onClick={() => setViewResult(r)} className="tbl-btn-view">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Mobile Cards (< sm) ── */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {paginated.map((r) => {
                const badge = getBadge(r.score);
                const passed = r.score >= 5;
                return (
                  <div key={r._id} className={`p-4 hover:bg-slate-50/60 transition-colors ${!passed ? "bg-red-50/40" : ""}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="tbl-avatar bg-gradient-to-br from-violet-400 to-violet-600 text-xs">
                        {(r.userId?.name || r.userId?.username || "?")[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 dark:text-slate-100 dark:text-white text-sm truncate">{r.userId?.name || "—"}</p>
                        <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{r.userId?.username || "—"}</p>
                      </div>
                      <span className="text-2xl font-bold text-gray-800 dark:text-slate-100 dark:text-white">{r.score}</span>
                    </div>
                    <ScoreBar score={r.score} />
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`tbl-badge ${badge.cls}`}>{badge.label}</span>
                      <span className={`tbl-badge ${passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}>
                        {passed ? "Passed" : "Failed"}
                      </span>
                      <button onClick={() => setViewResult(r)} className="tbl-btn-view ml-auto">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="admin-table-footer">
              <span>Showing <strong className="text-gray-600 dark:text-slate-300 dark:text-slate-300">{sorted.length}</strong> results</span>
              <span className="ml-auto">Highest: <strong className="text-gray-600 dark:text-slate-300 dark:text-slate-300">{highScore}</strong></span>
            </div>
            <Pagination {...paginationProps} />
          </>
        )}
      </div>
    </AdminLayout>
  );
}

export default ResultsManagement;
