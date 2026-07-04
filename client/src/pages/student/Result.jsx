import { useLocation, useNavigate } from "react-router-dom";
import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";

/* ── helpers ─────────────────────────────────────────────────────────────── */
const fmtTime = (secs) => {
  if (!secs || secs <= 0) return "—";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
};

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      })
    : new Date().toLocaleString("en-IN", {
        day: "2-digit", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      });

function getGrade(pct) {
  if (pct >= 90) return { label: "Outstanding",  grade: "A+", color: "#15803d", bg: "from-emerald-500 to-green-600",   ring: "#16a34a", emoji: "🏆" };
  if (pct >= 75) return { label: "Excellent",    grade: "A",  color: "#1d4ed8", bg: "from-blue-500 to-indigo-600",    ring: "#2563eb", emoji: "🌟" };
  if (pct >= 60) return { label: "Good",         grade: "B",  color: "#7c3aed", bg: "from-violet-500 to-purple-600",  ring: "#7c3aed", emoji: "👍" };
  if (pct >= 50) return { label: "Average",      grade: "C",  color: "#b45309", bg: "from-amber-500 to-orange-500",   ring: "#d97706", emoji: "📝" };
  return           { label: "Needs Improvement", grade: "F",  color: "#dc2626", bg: "from-red-500 to-rose-600",       ring: "#ef4444", emoji: "💪" };
}

/* ── Animated circular progress ─────────────────────────────────────────── */
function Ring({ pct, color, size = 140, stroke = 10 }) {
  const r   = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);
  useEffect(() => {
    const t = setTimeout(() => setOffset(circ * (1 - pct / 100)), 120);
    return () => clearTimeout(t);
  }, [pct, circ]);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)" }}/>
    </svg>
  );
}

/* ── Stat pill ───────────────────────────────────────────────────────────── */
function Stat({ label, value, sub, bg, text, border }) {
  return (
    <div className={`rounded-xl border p-4 text-center ${bg} ${border}`}>
      <p className={`text-2xl sm:text-3xl font-extrabold ${text}`}>{value}</p>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 mt-1">{label}</p>
      {sub && <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{sub}</p>}
    </div>
  );
}

/* ── No-result fallback / Unauthorized ─────────────────────────────────── */
function NoResult({ navigate }) {
  return (
    <StudentLayout>
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4 text-center px-4">
        <div className="bg-white border-t-4 border-red-600 shadow-xl p-10 max-w-md w-full">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-9 h-9 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-9V5a2 2 0 00-2-2H7a2 2 0 00-2 2v3m5 0h4m-4 0a2 2 0 00-2 2v5a2 2 0 002 2h4a2 2 0 002-2v-5a2 2 0 00-2-2m-4 0V8"/>
            </svg>
          </div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Examination System</p>
          <h2 className="text-2xl font-extrabold text-red-600 mb-2">Unauthorized Access</h2>
          <p className="text-slate-600 text-sm leading-relaxed mb-4">
            Result page can only be accessed after completing an exam. You may have refreshed the page or accessed this URL directly.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6 text-xs text-amber-700 text-left">
            To view past results, please visit your <strong>Exam History</strong> page.
          </div>
          <button onClick={() => navigate("/student/history", { replace: true })}
            className="w-full py-3 bg-[#1a237e] hover:bg-[#283593] text-white font-bold text-sm uppercase tracking-wider transition mb-2">
            View Exam History
          </button>
          <button onClick={() => navigate("/student/dashboard", { replace: true })}
            className="w-full py-2.5 border border-slate-300 text-slate-600 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50 transition">
            Return to Dashboard
          </button>
        </div>
      </div>
    </StudentLayout>
  );
}

/* ══ Main Result Page ═══════════════════════════════════════════════════════ */
export default function Result() {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const { user }   = useContext(AuthContext);
  const printRef   = useRef(null);
  const [copied, setCopied] = useState(false);

  // Block back button on result page — prevent going back to exam
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  if (!state?.result) return <NoResult navigate={navigate} />;

  const { result, timeTaken } = state;
  const { score, total, result: resultDoc } = result;

  /* ── Derived stats ── */
  const submittedAnswers = resultDoc?.answers || [];
  const unattempted  = submittedAnswers.filter((a) => !a || a === "").length;
  const attempted    = total - unattempted;
  const wrong        = attempted - score;            // attempted but wrong
  const pct          = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed       = pct >= 50;
  const grade        = getGrade(pct);
  const maxTime      = total * 60;                   // 1 min per question
  const timeUsed     = timeTaken || 0;
  const timeLeft     = Math.max(0, maxTime - timeUsed);
  const timePct      = maxTime > 0 ? Math.round((timeUsed / maxTime) * 100) : 0;
  const examDate     = resultDoc?.createdAt || new Date().toISOString();

  /* ── Performance summary text ── */
  const summary = (() => {
    if (pct >= 90) return "Exceptional performance! You have demonstrated mastery of the subject matter. Keep up the outstanding work.";
    if (pct >= 75) return "Excellent result! You have a strong grasp of the topics covered. Minor revision in weak areas will make you perfect.";
    if (pct >= 60) return "Good performance. You have passed comfortably. Focus on the topics you missed to improve further.";
    if (pct >= 50) return "You have passed, but there is significant room for improvement. Review unanswered and incorrect questions carefully.";
    return "You did not pass this time. Don't be discouraged — review all topics thoroughly and attempt the exam again. You can do it!";
  })();

  /* ── Print handler ── */
  const handlePrint = () => window.print();

  /* ── Copy result link ── */
  const handleCopy = async () => {
    const text = [
      `📋 Exam Result — WisdomQuantums`,
      `Candidate : ${user?.name || user?.username || "—"}`,
      `Date      : ${fmtDate(examDate)}`,
      `Score     : ${score} / ${total}`,
      `Percentage: ${pct}%`,
      `Status    : ${passed ? "✅ PASSED" : "❌ FAILED"}`,
      `Grade     : ${grade.grade}`,
      `Correct   : ${score}`,
      `Wrong     : ${wrong}`,
      `Unattempted: ${unattempted}`,
      `Time Taken: ${fmtTime(timeUsed)}`,
      `Portal    : ${window.location.origin}/student/result`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* ignore */
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : (user?.username?.[0] || "S").toUpperCase();

  return (
    <StudentLayout>
      {/* ── Print CSS — only result card prints ── */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #result-print, #result-print * { visibility: visible !important; }
          #result-print { position: fixed; inset: 0; padding: 24px; background: white; }
          .no-print { display: none !important; }
        }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.45s ease both; }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-5 pb-8">

        {/* ══ Official Header ══════════════════════════════════════════════ */}
        <div id="result-print" ref={printRef}>
          <div className="bg-[#1a237e] text-white rounded-t-2xl overflow-hidden">
            <div className="bg-[#0d1b6e] px-6 py-2 flex items-center justify-between text-[11px] tracking-wide">
              <span className="opacity-70 uppercase">WisdomQuantums — Online Examination Portal</span>
              <span className="opacity-70">{fmtDate(examDate)}</span>
            </div>
            <div className="px-6 py-5 flex items-center gap-5">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
                <img src="/logo.png" alt="logo" className="w-11 h-11 object-contain"/>
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-semibold tracking-[0.15em] text-blue-200 uppercase mb-0.5">
                  WisdomQuantums Solution Pvt. Ltd.
                </p>
                <h1 className="text-xl sm:text-2xl font-bold tracking-wide">EXAMINATION RESULT CARD</h1>
                <p className="text-blue-300 text-xs mt-0.5">Computer Based Test — Multiple Choice Questions</p>
              </div>
              <div className={`hidden sm:flex flex-col items-center px-5 py-3 rounded-xl border-2 ${
                passed ? "border-emerald-400 bg-emerald-600/20" : "border-red-400 bg-red-600/20"
              }`}>
                <span className="text-2xl font-extrabold">{grade.grade}</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${passed ? "text-emerald-300" : "text-red-300"}`}>
                  {passed ? "PASSED" : "FAILED"}
                </span>
              </div>
            </div>
          </div>

          {/* Candidate strip */}
          <div className="bg-[#283593] text-white px-6 py-3 flex flex-wrap gap-x-8 gap-y-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-blue-300 uppercase font-semibold">Candidate:</span>
              <span className="font-bold">{user?.name || user?.username || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-300 uppercase font-semibold">Username:</span>
              <span className="font-bold">@{user?.username || "—"}</span>
            </div>
            {user?.course && (
              <div className="flex items-center gap-2">
                <span className="text-blue-300 uppercase font-semibold">Course:</span>
                <span className="font-bold">{user.course}{user?.branch ? ` · ${user.branch}` : ""}</span>
              </div>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-blue-300 uppercase font-semibold">Exam Date:</span>
              <span className="font-bold">{fmtDate(examDate)}</span>
            </div>
          </div>

          {/* ══ Score Hero ══════════════════════════════════════════════════ */}
          <div className="bg-white border-x border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 px-6 py-8 fade-up">
            <div className="flex flex-col sm:flex-row items-center gap-8">

              {/* Circular ring */}
              <div className="relative shrink-0">
                <Ring pct={pct} color={grade.ring} size={150} stroke={11}/>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100">{pct}%</span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Score</span>
                  <span className="text-lg mt-0.5">{grade.emoji}</span>
                </div>
              </div>

              {/* Right: grade + summary */}
              <div className="flex-1 text-center sm:text-left">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-1">Performance Grade</p>
                <h2 className="text-3xl font-extrabold mb-1" style={{ color: grade.color }}>{grade.label}</h2>
                <p className={`inline-flex items-center gap-2 text-sm font-bold px-4 py-1.5 rounded-full mb-3 ${
                  passed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                }`}>
                  {passed ? "✅ PASSED" : "❌ FAILED"} · Grade {grade.grade}
                </p>
                <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm leading-relaxed max-w-lg">{summary}</p>
              </div>
            </div>
          </div>

          {/* ══ Stats Grid ══════════════════════════════════════════════════ */}
          <div className="bg-slate-50 dark:bg-slate-900 dark:bg-slate-900 border border-t-0 border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 px-6 py-5 fade-up" style={{ animationDelay: "0.1s" }}>
            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Detailed Score Breakdown</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <Stat label="Total Marks"    value={total}    sub="Questions"    bg="bg-white" text="text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100"  border="border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700"/>
              <Stat label="Obtained Marks" value={score}    sub={`out of ${total}`} bg="bg-[#e8eaf6]" text="text-[#1a237e]" border="border-[#c5cae9]"/>
              <Stat label="Percentage"     value={`${pct}%`} sub="of total"   bg="bg-white" text="text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200"  border="border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700"/>
              <Stat label="Correct"        value={score}    sub="right answers" bg="bg-emerald-50" text="text-emerald-700" border="border-emerald-200"/>
              <Stat label="Wrong"          value={wrong}    sub="incorrect"    bg="bg-red-50"     text="text-red-600"     border="border-red-200"/>
              <Stat label="Unattempted"    value={unattempted} sub="skipped"  bg="bg-amber-50"   text="text-amber-700"   border="border-amber-200"/>
            </div>
          </div>

          {/* ══ Progress bars ═══════════════════════════════════════════════ */}
          <div className="bg-white border border-t-0 border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 px-6 py-5 grid sm:grid-cols-2 gap-5 fade-up" style={{ animationDelay: "0.15s" }}>
            {/* Score accuracy */}
            <div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="font-semibold">Accuracy</span>
                <span className="font-bold text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200">{attempted > 0 ? Math.round((score / attempted) * 100) : 0}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#1a237e] to-blue-500 rounded-full transition-all duration-1000"
                  style={{ width: `${attempted > 0 ? (score / attempted) * 100 : 0}%` }}/>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-1">{score} correct out of {attempted} attempted</p>
            </div>
            {/* Attempt rate */}
            <div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="font-semibold">Attempt Rate</span>
                <span className="font-bold text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200">{Math.round((attempted / total) * 100)}%</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${(score/total)*100}%` }}/>
                <div className="h-full bg-red-400 transition-all duration-1000" style={{ width: `${(wrong/total)*100}%` }}/>
                <div className="h-full bg-amber-300 transition-all duration-1000" style={{ width: `${(unattempted/total)*100}%` }}/>
              </div>
              <div className="flex items-center gap-3 mt-1">
                {[["bg-emerald-500","Correct"],["bg-red-400","Wrong"],["bg-amber-300","Skipped"]].map(([c,l]) => (
                  <span key={l} className="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
                    <span className={`w-2 h-2 rounded-sm ${c}`}/>{l}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══ Time & Performance Summary ══════════════════════════════════ */}
        <div className="bg-white border border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 rounded-2xl overflow-hidden fade-up" style={{ animationDelay: "0.2s" }}>
          <div className="bg-slate-50 dark:bg-slate-900 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 px-5 py-3">
            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-widest">Time & Overall Performance</p>
          </div>
          <div className="p-5 grid sm:grid-cols-2 gap-5">
            {/* Time card */}
            <div className="border border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 uppercase tracking-wider">⏱ Time Analysis</p>
              <div className="space-y-2">
                {[
                  { label: "Time Taken",      value: fmtTime(timeUsed),  color: "text-[#1a237e]" },
                  { label: "Time Remaining",  value: fmtTime(timeLeft),  color: "text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200" },
                  { label: "Total Allotted",  value: fmtTime(maxTime),   color: "text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" },
                  { label: "Avg per Question", value: attempted > 0 ? fmtTime(Math.round(timeUsed / attempted)) : "—", color: "text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600" },
                ].map((r) => (
                  <div key={r.label} className="flex justify-between text-sm border-b border-slate-50 pb-1.5 last:border-0">
                    <span className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs">{r.label}</span>
                    <span className={`font-bold text-xs ${r.color}`}>{r.value}</span>
                  </div>
                ))}
              </div>
              {/* Time used progress */}
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-1">
                  <span>Time used</span><span>{timePct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${timePct > 80 ? "bg-red-500" : timePct > 60 ? "bg-amber-500" : "bg-[#1a237e]"}`}
                    style={{ width: `${timePct}%` }}/>
                </div>
              </div>
            </div>

            {/* Performance summary */}
            <div className="border border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 rounded-xl p-4">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 uppercase tracking-wider mb-3">📊 Performance Summary</p>
              <div className="space-y-2.5">
                {[
                  { label: "Questions Attempted", value: `${attempted} / ${total}`, pct: (attempted/total)*100, color: "bg-blue-500" },
                  { label: "Questions Correct",   value: `${score} / ${total}`,    pct: (score/total)*100,    color: "bg-emerald-500" },
                  { label: "Questions Wrong",      value: `${wrong} / ${total}`,    pct: (wrong/total)*100,    color: "bg-red-400" },
                  { label: "Questions Skipped",    value: `${unattempted} / ${total}`, pct: (unattempted/total)*100, color: "bg-amber-400" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-[11px] mb-0.5">
                      <span className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{row.label}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200">{row.value}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${row.color} rounded-full transition-all duration-1000`}
                        style={{ width: `${row.pct}%` }}/>
                    </div>
                  </div>
                ))}
              </div>
              <div className={`mt-4 px-4 py-2.5 rounded-lg text-xs font-semibold text-center border ${
                passed ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-red-50 border-red-200 text-red-700"
              }`}>
                {passed
                  ? `🎉 Congratulations! You passed with ${pct}% — Grade ${grade.grade}`
                  : `❌ You scored ${pct}%. Passing mark is 50%. Try again!`}
              </div>
            </div>
          </div>
        </div>

        {/* ══ Action Buttons ══════════════════════════════════════════════ */}
        <div className="no-print space-y-3 fade-up" style={{ animationDelay: "0.25s" }}>
          {/* Print + Copy row */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={handlePrint}
              className="flex items-center justify-center gap-2 py-3 bg-[#1a237e] hover:bg-[#283593] text-white text-sm font-semibold rounded-xl transition shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
              </svg>
              Print Result
            </button>
            <button onClick={handleCopy}
              className={`flex items-center justify-center gap-2 py-3 border-2 text-sm font-semibold rounded-xl transition ${
                copied
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-slate-300 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600 hover:border-[#1a237e] text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 hover:text-[#1a237e] bg-white"
              }`}>
              {copied ? (
                <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Copied!</>
              ) : (
                <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg> Copy Result</>
              )}
            </button>
          </div>

          {/* Nav buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button onClick={() => navigate("/student/exam-instructions")}
              className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white text-sm font-semibold rounded-xl transition shadow-md">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              Retake Exam
            </button>
            <button onClick={() => navigate("/student/score-analyzer")}
              className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-violet-600 to-purple-700 hover:opacity-90 text-white text-sm font-semibold rounded-xl transition shadow-md">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10"/></svg>
              Score Analyzer
            </button>
            <button onClick={() => navigate("/student/history")}
              className="flex items-center justify-center gap-2 py-3 border-2 border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 hover:border-indigo-300 bg-white text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 text-sm font-semibold rounded-xl transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Exam History
            </button>
            <button onClick={() => navigate("/student/dashboard")}
              className="flex items-center justify-center gap-2 py-3 border-2 border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 hover:border-indigo-300 bg-white text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 text-sm font-semibold rounded-xl transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
              Dashboard
            </button>
          </div>
        </div>

        {/* ══ Print Footer (only in print) ════════════════════════════════ */}
        <div className="hidden print:block border-t-2 border-[#1a237e] mt-6 pt-3 text-center text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
          <p>This is a computer generated result. For any queries contact WisdomQuantums Solution Pvt. Ltd.</p>
          <p className="mt-0.5">© 2026 WisdomQuantums Solution | Secure CBT Platform</p>
        </div>

      </div>
    </StudentLayout>
  );
}
