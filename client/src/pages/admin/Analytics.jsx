import { useEffect, useState } from "react";
import { getDashboardStats, getAllResults, getAllStudents } from "../../services/adminService";
import AdminLayout from "../../components/common/AdminLayout";

function MetricCard({ icon, label, value, sub, gradient, loading }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-md shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        {loading ? (
          <div className="h-7 w-20 bg-gray-200 rounded animate-pulse" />
        ) : (
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        )}
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function MiniBar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-500 w-24 shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-gray-700 w-6 text-right">{value}</span>
    </div>
  );
}

function Analytics() {
  const [stats, setStats] = useState({ totalStudents: 0, totalQuestions: 0, totalResults: 0 });
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getAllResults(), getAllStudents()])
      .then(([s, r, st]) => { setStats(s); setResults(r); setStudents(st); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Score distribution
  const scoreDist = [
    { label: "9–10 (A+)", min: 9, max: 10, color: "bg-emerald-500" },
    { label: "7–8 (A)", min: 7, max: 8, color: "bg-blue-500" },
    { label: "5–6 (B)", min: 5, max: 6, color: "bg-amber-500" },
    { label: "3–4 (C)", min: 3, max: 4, color: "bg-orange-500" },
    { label: "0–2 (F)", min: 0, max: 2, color: "bg-red-500" },
  ].map((d) => ({
    ...d,
    count: results.filter((r) => r.score >= d.min && r.score <= d.max).length,
  }));

  const maxDist = Math.max(...scoreDist.map((d) => d.count), 1);

  // Top performers
  const topPerformers = [...results]
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  // Stats
  const avgScore = results.length > 0
    ? (results.reduce((s, r) => s + r.score, 0) / results.length).toFixed(1) : 0;
  const passCount = results.filter((r) => r.score >= 5).length;
  const passRate = results.length > 0 ? ((passCount / results.length) * 100).toFixed(1) : 0;
  const highScore = results.length > 0 ? Math.max(...results.map((r) => r.score)) : 0;
  const lowScore = results.length > 0 ? Math.min(...results.map((r) => r.score)) : 0;
  const completedProfiles = students.filter((s) => s.name && s.email).length;

  const metrics = [
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
      label: "Total Students", value: stats.totalStudents, gradient: "from-blue-500 to-blue-600",
      sub: `${completedProfiles} with complete profile`,
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
      label: "Total Questions", value: stats.totalQuestions, gradient: "from-emerald-500 to-emerald-600",
      sub: "In question bank",
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
      label: "Exams Submitted", value: stats.totalResults, gradient: "from-violet-500 to-violet-600",
      sub: `${passCount} passed · ${stats.totalResults - passCount} failed`,
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>,
      label: "Average Score", value: avgScore, gradient: "from-amber-500 to-amber-600",
      sub: `Highest: ${highScore} · Lowest: ${lowScore}`,
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
      label: "Pass Rate", value: `${passRate}%`, gradient: "from-teal-500 to-teal-600",
      sub: `${passCount} of ${results.length} students`,
    },
    {
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
      label: "Highest Score", value: highScore, gradient: "from-rose-500 to-rose-600",
      sub: "All time best",
    },
  ];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">Overview of exam performance and student activity</p>
        </div>
        <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-full self-start">
          Last updated: {new Date().toLocaleTimeString("en-IN")}
        </span>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
        {metrics.map((m) => (
          <MetricCard key={m.label} {...m} loading={loading} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Score Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-1">Score Distribution</h2>
          <p className="text-xs text-gray-400 mb-5">Number of students per score range</p>

          {loading ? (
            <div className="space-y-3">
              {Array(5).fill(0).map((_, i) => <div key={i} className="h-4 bg-gray-200 rounded animate-pulse" />)}
            </div>
          ) : results.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No exam data yet</p>
          ) : (
            <div className="space-y-3.5">
              {scoreDist.map((d) => (
                <MiniBar key={d.label} label={d.label} value={d.count} max={maxDist} color={d.color} />
              ))}
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
              <div className="bg-emerald-50 rounded-xl px-3 py-2.5 text-center">
                <p className="text-xs text-gray-500">Pass Rate</p>
                <p className="text-lg font-bold text-emerald-600">{passRate}%</p>
              </div>
              <div className="bg-red-50 rounded-xl px-3 py-2.5 text-center">
                <p className="text-xs text-gray-500">Fail Rate</p>
                <p className="text-lg font-bold text-red-500">
                  {results.length > 0 ? (100 - parseFloat(passRate)).toFixed(1) : 0}%
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Pass / Fail Breakdown */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-800 mb-1">Performance Breakdown</h2>
          <p className="text-xs text-gray-400 mb-5">Grade-wise student count</p>

          {loading ? (
            <div className="space-y-3">
              {Array(4).fill(0).map((_, i) => <div key={i} className="h-8 bg-gray-200 rounded-xl animate-pulse" />)}
            </div>
          ) : results.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No exam data yet</p>
          ) : (
            <div className="space-y-2.5">
              {[
                { label: "Excellent (9-10)", count: results.filter((r) => r.score >= 9).length, color: "bg-emerald-500", light: "bg-emerald-50 text-emerald-700" },
                { label: "Good (7-8)", count: results.filter((r) => r.score >= 7 && r.score <= 8).length, color: "bg-blue-500", light: "bg-blue-50 text-blue-700" },
                { label: "Average (5-6)", count: results.filter((r) => r.score >= 5 && r.score <= 6).length, color: "bg-amber-500", light: "bg-amber-50 text-amber-700" },
                { label: "Below Average (3-4)", count: results.filter((r) => r.score >= 3 && r.score <= 4).length, color: "bg-orange-500", light: "bg-orange-50 text-orange-700" },
                { label: "Poor (0-2)", count: results.filter((r) => r.score <= 2).length, color: "bg-red-500", light: "bg-red-50 text-red-700" },
              ].map((g) => (
                <div key={g.label} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${g.color}`} />
                    <span className="text-sm text-gray-700">{g.label}</span>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${g.light}`}>
                    {g.count} student{g.count !== 1 ? "s" : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Performers Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-800">🏆 Top Performers</h2>
            <p className="text-xs text-gray-400 mt-0.5">Students ranked by highest score</p>
          </div>
          <span className="text-xs bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-medium border border-amber-100">
            Top {Math.min(topPerformers.length, 8)}
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-gray-200 rounded w-32" />
                  <div className="h-2.5 bg-gray-100 rounded w-20" />
                </div>
                <div className="h-6 w-10 bg-gray-200 rounded-full" />
              </div>
            ))}
          </div>
        ) : topPerformers.length === 0 ? (
          <p className="text-sm text-gray-400 py-12 text-center">No exam results yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wider text-left">
                  <th className="px-5 py-3 font-semibold">Rank</th>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Score</th>
                  <th className="px-5 py-3 font-semibold">Progress</th>
                  <th className="px-5 py-3 font-semibold">Grade</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topPerformers.map((r, i) => {
                  const medals = ["🥇", "🥈", "🥉"];
                  const pct = (r.score / 10) * 100;
                  const barColor = pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-blue-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
                  const grade = r.score >= 9 ? "A+" : r.score >= 7 ? "A" : r.score >= 5 ? "B" : r.score >= 3 ? "C" : "F";
                  const gradeColor = r.score >= 9 ? "bg-emerald-100 text-emerald-700" : r.score >= 7 ? "bg-blue-100 text-blue-700" : r.score >= 5 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600";

                  return (
                    <tr key={r._id} className={`hover:bg-gray-50/80 transition ${i < 3 ? "bg-amber-50/20" : ""}`}>
                      <td className="px-5 py-3.5">
                        <span className="text-lg">{medals[i] || `#${i + 1}`}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(r.userId?.name || r.userId?.username || "?")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">{r.userId?.name || "—"}</p>
                            <p className="text-xs text-gray-400">@{r.userId?.username || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-xl text-gray-800">{r.score}</td>
                      <td className="px-5 py-3.5 w-36">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-400">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${gradeColor}`}>{grade}</span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {new Date(r.examDate || r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default Analytics;
