import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";

const RULES = [
  { no: "01", title: "Full Screen Mode Mandatory", desc: "This examination must be conducted in Full Screen mode throughout the entire duration. Exiting full screen will trigger an immediate 5-second warning. Failure to return will result in automatic submission of your paper.", critical: true },
  { no: "02", title: "Do Not Refresh or Navigate Away", desc: "Refreshing the browser, pressing the Back button, or navigating away from the exam window will be treated as an attempt to leave the exam. This will trigger auto-submission immediately.", critical: true },
  { no: "03", title: "Stable Internet Connection Required", desc: "Ensure you have a reliable internet connection before starting. Loss of network connectivity for more than 5 seconds will automatically submit your responses as recorded at that point.", critical: true },
  { no: "04", title: "No Tab Switching Permitted", desc: "Switching to any other browser tab or application window during the examination is strictly prohibited and is treated as malpractice. This will trigger a 5-second countdown before auto-submission.", critical: true },
  { no: "05", title: "Time Limit — 1 Minute Per Question", desc: "The examination carries a total duration based on the number of questions. Each question is allotted 1 minute. The clock starts immediately upon loading the exam and cannot be paused.", critical: false },
  { no: "06", title: "Single Final Submission", desc: "Once you click 'Submit Examination', your responses are final and cannot be modified. You may review and change answers within the allotted time before final submission.", critical: false },
  { no: "07", title: "Multiple Choice Questions (MCQ)", desc: "Each question has four options. Only ONE option is correct. There is no negative marking in this examination. Unanswered questions will carry zero marks.", critical: false },
  { no: "08", title: "Camera & Microphone Access Required", desc: "For proctoring purposes, your camera and microphone must remain active throughout the examination. These permissions will be verified in the system check before the exam begins.", critical: false },
  { no: "09", title: "System Compatibility Check", desc: "Your browser and system configuration will be verified before the exam. Use Google Chrome (version 90+) or Microsoft Edge for optimal performance and compatibility.", critical: false },
  { no: "10", title: "Malpractice & Disqualification", desc: "Any form of malpractice including use of external resources, screen recording, copying questions, or seeking assistance will lead to immediate cancellation of your examination and possible disciplinary action.", critical: false },
];

export default function Instructions() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [agreed, setAgreed] = useState(false);

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "long", year: "numeric",
  });
  const time = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit", hour12: true,
  });

  return (
    <StudentLayout>
      <div className="max-w-5xl mx-auto space-y-0">

        {/* ── Official Header Banner ── */}
        <div className="bg-[#1a237e] text-white">
          {/* Top strip */}
          <div className="bg-[#0d1b6e] px-6 py-2 flex items-center justify-between text-[11px] tracking-wide">
            <span className="opacity-70">EXAMINATION MANAGEMENT SYSTEM</span>
            <span className="opacity-70">{today} | {time}</span>
          </div>
          {/* Main header */}
          <div className="px-6 py-5 flex items-center gap-5">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
              <img src="/logo.png" alt="WisdomQuantums" className="w-11 h-11 object-contain" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-semibold tracking-[0.15em] text-blue-200 uppercase mb-0.5">
                WisdomQuantums Solution Pvt. Ltd.
              </p>
              <h1 className="text-xl sm:text-2xl font-bold tracking-wide">
                ONLINE EXAMINATION PORTAL
              </h1>
              <p className="text-blue-300 text-xs mt-0.5 tracking-wide">
                Examination Instructions &amp; Undertaking Form
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-1">
              <div className="bg-white/10 border border-white/20 rounded px-3 py-1 text-center">
                <p className="text-[10px] text-blue-200 uppercase tracking-wider">Exam Type</p>
                <p className="text-sm font-bold">CBT &mdash; MCQ</p>
              </div>
            </div>
          </div>
          {/* Candidate info strip */}
          <div className="bg-[#283593] px-6 py-3 flex flex-wrap gap-x-8 gap-y-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-blue-300 uppercase tracking-wide font-semibold">Candidate:</span>
              <span className="font-bold">{user?.name || user?.username || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-300 uppercase tracking-wide font-semibold">Username:</span>
              <span className="font-bold">{user?.username || "—"}</span>
            </div>
            {user?.course && (
              <div className="flex items-center gap-2">
                <span className="text-blue-300 uppercase tracking-wide font-semibold">Course:</span>
                <span className="font-bold">{user.course}{user?.branch ? ` — ${user.branch}` : ""}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-blue-300 uppercase tracking-wide font-semibold">Mode:</span>
              <span className="font-bold text-yellow-300">FULLSCREEN ONLY</span>
            </div>
          </div>
        </div>

        {/* ── Exam Info Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-x border-b border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">
          {[
            { label: "Total Questions", value: "50",      sub: "Multiple Choice" },
            { label: "Total Duration",  value: "50 Mins", sub: "1 min/question"  },
            { label: "Passing Marks",   value: "50%",     sub: "25 correct"      },
            { label: "Negative Marking",value: "None",    sub: "No penalty"      },
          ].map((s, i) => (
            <div key={s.label} className={`px-5 py-4 text-center ${i < 3 ? "border-r border-slate-200 dark:border-slate-700" : ""}`}>
              <p className="text-xl font-extrabold text-[#1a237e] dark:text-white">{s.value}</p>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-100 mt-0.5">{s.label}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-300 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Main content ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 border-x border-b border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">

          {/* Instructions list */}
          <div className="lg:col-span-2 border-r border-slate-200 dark:border-slate-700">
            {/* Section title */}
            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-100 uppercase tracking-widest">
                General Instructions
              </p>
              <span className="text-[10px] text-slate-400 dark:text-slate-300">Scroll to read all</span>
            </div>

            <div className="overflow-y-auto max-h-[460px]">
              {RULES.map((r, i) => (
                <div key={i}
                  className={`flex gap-4 px-6 py-4 border-b border-slate-100 dark:border-slate-700 last:border-0 transition-colors ${
                    r.critical ? "hover:bg-red-50/40 dark:hover:bg-red-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-700"
                  }`}>
                  {/* Number */}
                  <div className={`w-7 h-7 rounded flex items-center justify-center text-[11px] font-extrabold shrink-0 mt-0.5 ${
                    r.critical ? "bg-red-100 text-red-700" : "bg-[#e8eaf6] dark:bg-indigo-900/40 text-[#1a237e] dark:text-indigo-300"
                  }`}>
                    {r.no}
                  </div>
                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className={`text-sm font-bold ${r.critical ? "text-red-700" : "text-slate-800 dark:text-white"}`}>
                        {r.title}
                      </p>
                      {r.critical && (
                        <span className="text-[9px] font-extrabold bg-red-600 text-white px-1.5 py-0.5 rounded uppercase tracking-wider">
                          Critical
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">{r.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Declaration */}
            <div className="px-6 py-5 bg-[#f5f5f5] dark:bg-slate-800 border-t-2 border-[#1a237e]">
              <p className="text-[11px] font-bold text-[#1a237e] dark:text-white uppercase tracking-wider mb-3">
                Candidate Declaration
              </p>
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#1a237e] shrink-0 cursor-pointer"
                />
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  I hereby declare that I have read and fully understood all the examination instructions mentioned above.
                  I solemnly affirm that I will not use any unfair means during the examination. I understand and agree
                  that any violation of the above rules — including exiting fullscreen, tab switching, network
                  disconnection, or use of unauthorized resources — will result in automatic submission of my answers
                  and possible disqualification.
                </p>
              </label>
            </div>
          </div>

          {/* Right panel */}
          <div className="flex flex-col">
            {/* Section title */}
            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-100 uppercase tracking-widest">Exam Summary</p>
            </div>

            <div className="p-5 flex-1 flex flex-col gap-4">
              {/* Candidate card */}
              <div className="border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg overflow-hidden">
                <div className="bg-[#1a237e] px-4 py-2">
                  <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Candidate Profile</p>
                </div>
                <div className="p-4 flex items-start gap-3">
                  <div className="w-14 h-14 rounded border-2 border-[#1a237e] bg-[#e8eaf6] dark:bg-indigo-900/30 flex items-center justify-center text-lg font-extrabold text-[#1a237e] dark:text-white shrink-0 overflow-hidden">
                    {user?.profilePhoto ? (
                      <img src={user.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      user?.name
                        ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
                        : (user?.username?.[0] || "S").toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{user?.name || user?.username}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">@{user?.username}</p>
                    {user?.college && <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5 truncate">{user.college}</p>}
                    {user?.course  && <p className="text-xs text-[#1a237e] dark:text-indigo-300 font-semibold mt-1">{user.course}{user?.branch ? ` · ${user.branch}` : ""}</p>}
                  </div>
                </div>
              </div>

              {/* Key rules summary */}
              <div className="border border-slate-200 dark:border-slate-700 dark:bg-slate-800 rounded-lg overflow-hidden">
                <div className="bg-red-600 px-4 py-2">
                  <p className="text-[10px] font-bold text-red-100 uppercase tracking-widest">&#9888; Critical Alerts</p>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {[
                    "Exit fullscreen → 5s auto-submit",
                    "Tab switch → 5s auto-submit",
                    "Network loss → 5s auto-submit",
                    "Refresh page → instant submit",
                    "Camera must remain ON",
                  ].map((rule) => (
                    <div key={rule} className="px-4 py-2.5 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                      <p className="text-xs text-slate-700 dark:text-slate-200">{rule}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Important notice */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-700 rounded-lg p-3.5">
                <p className="text-[11px] font-extrabold text-yellow-800 dark:text-yellow-300 uppercase tracking-wider mb-1.5">
                  &#128204; Before You Start
                </p>
                <ul className="text-xs text-yellow-800 dark:text-yellow-200 space-y-1">
                  <li>&#10003; Keep stable internet throughout</li>
                  <li>&#10003; Allow camera &amp; microphone access</li>
                  <li>&#10003; Close all other applications</li>
                  <li>&#10003; Use only Chrome or Edge browser</li>
                </ul>
              </div>
            </div>

            {/* Action area */}
            <div className="p-5 border-t-2 border-[#1a237e] bg-[#f5f5f5] dark:bg-slate-800 space-y-2.5">
              <button
                onClick={() => navigate("/student/browser-check", { state: { fromInstructions: true } })}
                disabled={!agreed}
                className={`w-full py-3.5 font-bold text-sm uppercase tracking-wider transition-all ${
                  agreed
                    ? "bg-[#1a237e] hover:bg-[#283593] text-white shadow-lg cursor-pointer"
                    : "bg-slate-300 dark:bg-slate-600 text-slate-400 dark:text-slate-400 cursor-not-allowed"
                }`}
              >
                {agreed ? "▶  Proceed to System Check" : "☐  Accept Declaration First"}
              </button>
              <button
                onClick={() => navigate("/student/dashboard")}
                className="w-full py-2.5 border border-slate-400 dark:border-slate-500 text-slate-600 dark:text-white text-xs font-semibold uppercase tracking-wider hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                &#8592; Return to Dashboard
              </button>
              <p className="text-center text-[10px] text-slate-400 dark:text-slate-300 pt-1">
                By proceeding, you accept all terms and conditions of this examination.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border border-t-0 border-slate-300 dark:border-slate-600 bg-[#f5f5f5] dark:bg-slate-800 px-6 py-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-300">
          <span>&#169; 2026 WisdomQuantums Solution Pvt. Ltd. | All Rights Reserved</span>
          <span>Examination Portal v1.0 | Secure CBT Platform</span>
        </div>
      </div>
    </StudentLayout>
  );
}
