import { useNavigate } from "react-router-dom";
import StudentLayout from "../../components/common/StudentLayout";

const FEATURES = [
  { icon: "🖥️", title: "Computer-Based Testing",   desc: "Fully digital MCQ-based exams with auto-grading, real-time timers, and instant results." },
  { icon: "🔒", title: "Secure & Proctored",        desc: "Fullscreen enforcement, tab-switch detection, and network monitoring ensure exam integrity." },
  { icon: "📊", title: "Score Analytics",           desc: "Detailed performance insights — grade distribution, trends, win streak, and pass rate analysis." },
  { icon: "🎓", title: "Certified Results",         desc: "Download official achievement certificates in PDF, PNG or JPEG after passing any exam." },
  { icon: "⚡", title: "Instant Evaluation",        desc: "Results are computed and displayed immediately after submission — no waiting period." },
  { icon: "📱", title: "Responsive Design",         desc: "Optimized for desktop and laptop browsers for the best examination experience." },
];

const STATS = [
  { value: "50+",    label: "Questions Per Exam",   color: "text-indigo-600",  bg: "bg-indigo-50"  },
  { value: "1 Min",  label: "Per Question",         color: "text-purple-600",  bg: "bg-purple-50"  },
  { value: "50%",    label: "Passing Threshold",    color: "text-emerald-600", bg: "bg-emerald-50" },
  { value: "∞",      label: "Retake Attempts",      color: "text-amber-600",   bg: "bg-amber-50"   },
];

const TEAM = [
  { name: "Mr. Sumit Singh",  role: "Director & CEO",        initial: "SS", color: "from-indigo-500 to-purple-600" },
  { name: "Tech Team",        role: "Platform Development",  initial: "TT", color: "from-emerald-500 to-teal-600"  },
  { name: "Academic Team",    role: "Content & Curriculum",  initial: "AT", color: "from-amber-500 to-orange-600"  },
];

const TIMELINE = [
  { year: "2024", event: "WisdomQuantums founded with a vision to digitize academic examinations." },
  { year: "2024", event: "CBT portal v1.0 launched — first batch of students assessed." },
  { year: "2025", event: "Score Analyzer and Certificate system introduced." },
  { year: "2026", event: "Advanced proctoring, analytics dashboard, and role-based access added." },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <StudentLayout>
      {/* ── Hero Banner ── */}
      <div className="relative bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#0f172a] rounded-2xl overflow-hidden mb-7 shadow-2xl">
        {/* Decorative circles */}
        <div className="absolute -top-16 -left-16 w-64 h-64 bg-indigo-500/10 rounded-full pointer-events-none" />
        <div className="absolute -bottom-20 -right-10 w-80 h-80 bg-purple-500/10 rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-500/5 rounded-full pointer-events-none" />

        {/* Gold border */}
        <div className="absolute inset-3 border border-yellow-400/20 rounded-xl pointer-events-none" />

        <div className="relative px-8 py-10 flex flex-col sm:flex-row items-center gap-8">
          {/* Logo */}
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 flex items-center justify-center border-2 border-yellow-400/40 shadow-xl shrink-0">
            <img src="/logo.png" alt="WisdomQuantums" className="w-14 h-14 object-contain" />
          </div>
          <div className="text-white text-center sm:text-left">
            <p className="text-xs font-bold tracking-[4px] text-indigo-300 uppercase mb-1">About Us</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              WisdomQuantums
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-violet-400">
                Solution Pvt. Ltd.
              </span>
            </h1>
            <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm mt-2 max-w-lg">
              India's trusted online examination platform — delivering secure, transparent, and intelligent computer-based testing for academic institutions.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-7">

        {/* ── Stats Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className={`${s.bg} dark:bg-slate-800 rounded-2xl p-5 text-center border border-white dark:border-slate-700 shadow-sm`}>
              <p className={`text-3xl font-extrabold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Mission & Vision ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-7">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center text-xl mb-4">🎯</div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">Our Mission</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              To democratize quality education assessment by providing every student access to fair, secure, and
              efficient computer-based examination infrastructure — regardless of geography or institution size.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-7">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center text-xl mb-4">🔭</div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">Our Vision</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              To become India's most trusted EdTech examination platform — powering millions of student assessments
              with AI-driven analytics, certified results, and zero tolerance for malpractice.
            </p>
          </div>
        </div>

        {/* ── Platform Features ── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-widest">Platform Features</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4 p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/60 transition border border-transparent hover:border-slate-200 dark:hover:border-slate-600">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-xl shrink-0">{f.icon}</div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{f.title}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── How the Exam Works ── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-widest">How the Exam Works</h2>
          </div>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-0 sm:gap-0 relative">
              {[
                { step:"01", title:"Read Instructions",    desc:"Review all exam rules, time limits, and guidelines carefully.",         color:"bg-indigo-600" },
                { step:"02", title:"System Check",         desc:"Verify browser, camera, microphone, and internet connection.",          color:"bg-purple-600" },
                { step:"03", title:"Attempt Questions",    desc:"Answer 50 MCQ questions — 1 minute per question, no negative marking.", color:"bg-violet-600" },
                { step:"04", title:"Get Results",          desc:"Instant score, grade, and performance analysis after submission.",      color:"bg-fuchsia-600" },
                { step:"05", title:"Download Certificate", desc:"Earn your official certificate if you score 50% or above.",            color:"bg-pink-600"   },
              ].map((s, i) => (
                <div key={s.step} className="flex-1 flex flex-col items-center text-center px-3 relative">
                  {i < 4 && <div className="hidden sm:block absolute top-5 left-[calc(50%+20px)] right-[calc(-50%+20px)] h-0.5 bg-slate-200 dark:bg-slate-700 z-0" />}
                  <div className={`w-10 h-10 ${s.color} rounded-full flex items-center justify-center text-white text-xs font-extrabold mb-3 z-10 shadow-lg`}>{s.step}</div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mb-1">{s.title}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Timeline ── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-widest">Our Journey</h2>
          </div>
          <div className="p-6 space-y-0">
            {TIMELINE.map((t, i) => (
              <div key={i} className="flex gap-5 relative pb-6 last:pb-0">
                {i < TIMELINE.length - 1 && (
                  <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-700" />
                )}
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shrink-0 shadow-md z-10">
                  {t.year.slice(2)}
                </div>
                <div className="pt-1">
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-0.5">{t.year}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{t.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Team ── */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-widest">Leadership & Team</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {TEAM.map((m) => (
              <div key={m.name} className="flex flex-col items-center text-center p-6 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-500/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/20 transition">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-white text-xl font-extrabold mb-3 shadow-lg`}>
                  {m.initial}
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{m.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{m.role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Contact / CTA ── */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 rounded-2xl p-7 shadow-xl shadow-indigo-200">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="text-white text-center sm:text-left">
              <h3 className="text-xl font-bold mb-1">Ready to take your exam?</h3>
              <p className="text-indigo-200 text-sm">Check your preparation, attempt the exam, and earn your certificate today.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <button onClick={() => navigate("/student/exam-instructions")}
                className="bg-white text-indigo-700 hover:bg-indigo-50 font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-lg">
                Start Exam →
              </button>
              <button onClick={() => navigate("/student/score-analyzer")}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-5 py-2.5 rounded-xl text-sm transition">
                Score Analyzer
              </button>
            </div>
          </div>
        </div>

      </div>
    </StudentLayout>
  );
}
