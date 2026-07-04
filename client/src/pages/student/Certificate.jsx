import { useContext, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";
import { getExamHistory } from "../../services/studentService";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

/* ── helpers ── */
const pct = (score, total) => (total > 0 ? Math.round((score / total) * 100) : 0);

const gradeInfo = (p) => {
  if (p >= 90) return { grade: "A+", label: "Outstanding", color: "#7c3aed", light: "#ede9fe" };
  if (p >= 75) return { grade: "A",  label: "Excellent",   color: "#059669", light: "#d1fae5" };
  if (p >= 60) return { grade: "B",  label: "Good",        color: "#2563eb", light: "#dbeafe" };
  if (p >= 50) return { grade: "C",  label: "Average",     color: "#d97706", light: "#fef3c7" };
  return         { grade: "F",  label: "Needs Work",   color: "#dc2626", light: "#fee2e2" };
};

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

const makeCertId = (result) =>
  result
    ? `WQ-${new Date(result.examDate || result.createdAt).getFullYear()}-${String(result._id || "000").slice(-6).toUpperCase()}`
    : "WQ-2024-000000";

/* ════ Certificate Template — Light, Clean, Professional (1122×794) ════ */
function CertTemplate({ user, result, certId }) {
  const total = result?.total || 10;
  const score = result?.score || 0;
  const p = pct(score, total);
  const gi = gradeInfo(p);
  const examDate = fmtDate(result?.examDate || result?.createdAt || new Date());
  const issueDate = fmtDate(new Date());

  return (
    <div id="certificate-template" style={{
      width: "1122px", height: "794px",
      background: "#ffffff",
      position: "relative", overflow: "hidden",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      boxSizing: "border-box",
      border: "1px solid #e2e8f0",
    }}>
      {/* Top accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "6px", background: "linear-gradient(90deg,#4f46e5,#7c3aed,#06b6d4)" }} />

      {/* Outer border */}
      <div style={{ position: "absolute", inset: "18px", border: "1.5px solid #e2e8f0", borderRadius: "12px", pointerEvents: "none" }} />

      {/* Subtle corner accents */}
      {[
        { top: "14px", left: "14px", borderTop: "3px solid #4f46e5", borderLeft: "3px solid #4f46e5" },
        { top: "14px", right: "14px", borderTop: "3px solid #4f46e5", borderRight: "3px solid #4f46e5" },
        { bottom: "14px", left: "14px", borderBottom: "3px solid #4f46e5", borderLeft: "3px solid #4f46e5" },
        { bottom: "14px", right: "14px", borderBottom: "3px solid #4f46e5", borderRight: "3px solid #4f46e5" },
      ].map((s, i) => (
        <div key={i} style={{ position: "absolute", width: "22px", height: "22px", ...s, pointerEvents: "none" }} />
      ))}

      {/* ── HEADER ── */}
      <div style={{ position: "absolute", top: "30px", left: "50%", transform: "translateX(-50%)", width: "calc(100% - 60px)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" }}>
        {/* Logo + org */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "58px", height: "58px", borderRadius: "12px", background: "linear-gradient(135deg,#4f46e5,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(79,70,229,0.3)" }}>
            <img src="/logo.png" alt="Logo" style={{ width: "40px", height: "40px", objectFit: "contain" }} />
          </div>
          <div>
            <p style={{ fontSize: "11px", fontWeight: 700, color: "#1e1b4b", letterSpacing: "1.5px", textTransform: "uppercase", margin: 0 }}>WisdomQuantums Solution Pvt. Ltd.</p>
            <p style={{ fontSize: "8px", color: "#94a3b8", letterSpacing: "1.5px", textTransform: "uppercase", margin: "3px 0 0" }}>Online Examination Portal · Est. 2024</p>
          </div>
        </div>
        {/* Cert no */}
        <div style={{ textAlign: "right", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 16px" }}>
          <p style={{ fontSize: "7.5px", color: "#94a3b8", letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>Certificate No.</p>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#4f46e5", margin: "3px 0 0", letterSpacing: "1px" }}>{certId}</p>
          <p style={{ fontSize: "7px", color: "#10b981", fontWeight: 600, letterSpacing: "1px", margin: "3px 0 0" }}>✓ VERIFIED · AUTHENTIC</p>
        </div>
      </div>

      {/* Divider line */}
      <div style={{ position: "absolute", top: "110px", left: "38px", right: "38px", height: "1px", background: "linear-gradient(90deg,transparent,#e2e8f0 20%,#c7d2fe 50%,#e2e8f0 80%,transparent)" }} />

      {/* ── MAIN BODY ── */}
      <div style={{ position: "absolute", top: "126px", left: "38px", right: "38px", bottom: "38px", display: "flex", gap: "24px" }}>

        {/* LEFT — Certificate text */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: "9.5px", letterSpacing: "5px", color: "#818cf8", fontWeight: 700, textTransform: "uppercase", margin: "0 0 10px" }}>Certificate of Achievement</p>
            <p style={{ fontSize: "11px", color: "#64748b", margin: "0 0 6px", letterSpacing: "0.5px" }}>This is to certify that</p>
            <h1 style={{ fontSize: "46px", fontWeight: 800, margin: "0 0 2px", color: "#1e1b4b", lineHeight: 1.05, letterSpacing: "-1px" }}>
              {user?.name || user?.username || "Student"}
            </h1>
            <p style={{ fontSize: "10px", color: "#94a3b8", margin: "0 0 16px", letterSpacing: "0.5px" }}>
              @{user?.username}{user?.college ? `  ·  ${user.college}` : ""}{user?.course ? `  ·  ${user.course}` : ""}{user?.branch ? ` (${user.branch})` : ""}
            </p>
            <p style={{ fontSize: "12px", color: "#475569", lineHeight: 1.9, margin: "0 0 18px", maxWidth: "520px" }}>
              has successfully completed the{" "}
              <span style={{ color: "#4f46e5", fontWeight: 600 }}>Online Competency Assessment Examination</span>
              {" "}conducted by{" "}
              <span style={{ color: "#4f46e5", fontWeight: 600 }}>WisdomQuantums Solution Pvt. Ltd.</span>
              {" "}and has demonstrated exceptional knowledge and commitment to excellence.
            </p>

            {/* Score badges */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {[
                { label: "Score",   value: `${score} / ${total}`, bg: "#eef2ff", color: "#4338ca" },
                { label: "Percent", value: `${p}%`,               bg: "#f3e8ff", color: "#7c3aed" },
                { label: "Grade",   value: gi.grade,              bg: gi.light,  color: gi.color  },
                { label: "Result",  value: gi.label,              bg: "#d1fae5", color: "#065f46" },
              ].map((b) => (
                <div key={b.label} style={{ background: b.bg, borderRadius: "10px", padding: "8px 16px", textAlign: "center", border: `1px solid ${b.color}22` }}>
                  <p style={{ fontSize: "18px", fontWeight: 800, color: b.color, margin: 0, lineHeight: 1 }}>{b.value}</p>
                  <p style={{ fontSize: "7.5px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "2px", margin: "4px 0 0" }}>{b.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom dates */}
          <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "12px", display: "flex", gap: "30px" }}>
            {[
              { label: "Exam Date",  val: examDate },
              { label: "Issue Date", val: issueDate },
              { label: "Exam Type",  val: "CBT — MCQ" },
              { label: "Platform",   val: "wisdomquantums.com" },
            ].map((d) => (
              <div key={d.label}>
                <p style={{ fontSize: "7.5px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "2px", margin: "0 0 3px" }}>{d.label}</p>
                <p style={{ fontSize: "11px", fontWeight: 600, color: "#334155", margin: 0 }}>{d.val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Seal + Signature */}
        <div style={{ width: "220px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", borderLeft: "1px solid #f1f5f9", paddingLeft: "24px" }}>

          {/* Grade seal */}
          <div style={{ textAlign: "center" }}>
            <div style={{ width: "114px", height: "114px", borderRadius: "50%", background: `linear-gradient(135deg,${gi.light},#ffffff)`, border: `3px solid ${gi.color}`, margin: "0 auto 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 28px ${gi.color}30`, position: "relative" }}>
              <p style={{ fontSize: "34px", fontWeight: 900, color: gi.color, margin: 0, lineHeight: 1 }}>{gi.grade}</p>
              <p style={{ fontSize: "6.5px", color: gi.color, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", margin: "4px 0 0", opacity: 0.75 }}>GRADE</p>
              <div style={{ position: "absolute", inset: "-9px", borderRadius: "50%", border: `2px dashed ${gi.color}50` }} />
            </div>
            <p style={{ fontSize: "7.5px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "2px", margin: 0 }}>Excellence Seal</p>
          </div>

          {/* Signature */}
          <div style={{ width: "100%" }}>
            <div style={{ textAlign: "center", padding: "12px 10px", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "14px" }}>
              <p style={{ fontFamily: "'Brush Script MT','Dancing Script',cursive", fontSize: "26px", color: "#4f46e5", margin: "0 0 6px", borderBottom: "1px solid #e2e8f0", paddingBottom: "6px" }}>
                Mr. Sumit Singh
              </p>
              <p style={{ fontSize: "7.5px", color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", margin: 0 }}>Director</p>
              <p style={{ fontSize: "7px", color: "#94a3b8", letterSpacing: "1px", margin: "2px 0 0" }}>WisdomQuantums Solution Pvt. Ltd.</p>
              <p style={{ fontSize: "6.5px", color: "#10b981", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", margin: "4px 0 0" }}>Authorized Signatory</p>
            </div>

            {/* Company stamp */}
            <div style={{ textAlign: "center" }}>
              <div style={{ width: "72px", height: "72px", borderRadius: "50%", border: "2.5px solid #c7d2fe", background: "#f5f3ff", margin: "0 auto 6px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <p style={{ fontSize: "6.5px", color: "#4f46e5", fontWeight: 700, letterSpacing: "1px", padding: "0 6px", margin: 0, lineHeight: 1.4, textAlign: "center" }}>COMPANY<br />STAMP</p>
                <p style={{ fontSize: "6px", color: "#818cf8", margin: "3px 0 0", fontWeight: 600 }}>WQ · 2024</p>
              </div>
              <p style={{ fontSize: "7px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "2px", margin: 0 }}>Official Stamp</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom accent bar */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "4px", background: "linear-gradient(90deg,#4f46e5,#7c3aed,#06b6d4)" }} />
    </div>
  );
}

/* ════ Eligible Exam Selector Card ════ */
function EligibleCard({ item, selected, onSelect }) {
  const t = item.total || 10;
  const p = pct(item.score, t);
  const gi = gradeInfo(p);
  return (
    <button
      onClick={() => onSelect(item)}
      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
        selected
          ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 shadow-sm"
          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-700"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-extrabold"
            style={{ background: gi.light, color: gi.color }}>
            {gi.grade}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">{item.score}/{t} — {p}%</p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {new Date(item.examDate || item.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">Pass</span>
          {selected && <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-2.5 py-1 rounded-full">Selected ✓</span>}
        </div>
      </div>
    </button>
  );
}

/* ════ Main Certificate Page ════ */
export default function Certificate() {
  const { state } = useLocation();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);
  const [dlType, setDlType] = useState("");
  const [imgFormat, setImgFormat] = useState("png");
  const [eligibleExams, setEligibleExams] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [selectedResult, setSelectedResult] = useState(state?.result || null);

  useEffect(() => {
    if (!state?.result) {
      setHistoryLoading(true);
      getExamHistory()
        .then((data) => {
          const passed = data.filter((r) => pct(r.score, r.total || 10) >= 50);
          setEligibleExams(passed);
          if (passed.length > 0) setSelectedResult(passed[passed.length - 1]);
        })
        .catch(() => {})
        .finally(() => setHistoryLoading(false));
    } else {
      getExamHistory()
        .then((data) => {
          const passed = data.filter((r) => pct(r.score, r.total || 10) >= 50);
          setEligibleExams(passed);
        })
        .catch(() => {});
    }
  }, []);

  const result = selectedResult;
  const certId = makeCertId(result);
  const total = result?.total || 10;
  const score = result?.score || 0;
  const p = pct(score, total);
  const gi = gradeInfo(p);

  const captureCanvas = async () => {
    const el = document.getElementById("certificate-template");
    if (!el) throw new Error("Certificate element not found");
    return await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#ffffff", logging: false });
  };

  const downloadPDF = async () => {
    setDownloading(true); setDlType("pdf");
    try {
      const canvas = await captureCanvas();
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`WQ_Certificate_${user?.name || user?.username}_${certId}.pdf`);
    } catch { alert("PDF generation failed. Please try again."); }
    finally { setDownloading(false); setDlType(""); }
  };

  const downloadImage = async () => {
    setDownloading(true); setDlType("img");
    try {
      const canvas = await captureCanvas();
      const mime = imgFormat === "jpg" ? "image/jpeg" : "image/png";
      const ext  = imgFormat === "jpg" ? "jpg" : "png";
      const url  = canvas.toDataURL(mime, 0.95);
      const a = document.createElement("a");
      a.href = url; a.download = `WQ_Certificate_${user?.name || user?.username}_${certId}.${ext}`; a.click();
    } catch { alert("Image export failed. Please try again."); }
    finally { setDownloading(false); setDlType(""); }
  };

  /* ── Loading ── */
  if (historyLoading) {
    return (
      <StudentLayout>
        <div className="flex flex-col items-center justify-center h-64 gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 dark:text-slate-500 text-sm">Loading your certificates…</p>
        </div>
      </StudentLayout>
    );
  }

  /* ── No eligible exams ── */
  if (!result && eligibleExams.length === 0) {
    return (
      <StudentLayout>
        <div className="flex flex-col items-center justify-center h-80 gap-5 text-center px-4">
          <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center text-4xl">🎓</div>
          <div>
            <p className="text-slate-700 dark:text-white font-bold text-lg">No Certificates Yet</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-1 max-w-xs">Pass at least one exam (score ≥ 50%) to earn a certificate.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate("/student/exam-instructions")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition">
              Take an Exam
            </button>
            <button onClick={() => navigate("/student/score-analyzer")}
              className="border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500/60 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-6 py-2.5 rounded-xl text-sm font-medium transition bg-white dark:bg-slate-800">
              Score Analyzer
            </button>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2.5">
            <span className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-lg">🎓</span>
            Achievement Certificate
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Download your official certificate in PDF, PNG or JPG</p>
        </div>
        <button onClick={() => navigate("/student/score-analyzer")}
          className="self-start sm:self-center flex items-center gap-2 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500/60 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-4 py-2.5 rounded-xl text-sm font-medium transition bg-white dark:bg-slate-800">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Score Analyzer
        </button>
      </div>

      <div className="space-y-5">

        {/* ── Exam Selector ── */}
        {eligibleExams.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-white">Your Eligible Certificates</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{eligibleExams.length} passed exam{eligibleExams.length > 1 ? "s" : ""} — select one to view</p>
              </div>
              <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full">
                {eligibleExams.length} Available
              </span>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {eligibleExams.map((item, i) => (
                <EligibleCard
                  key={item._id || i}
                  item={item}
                  selected={selectedResult?._id === item._id}
                  onSelect={setSelectedResult}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Score summary ── */}
        {result && (
          <div className="flex flex-wrap gap-3">
            {[
              { label: "Score",      val: `${score}/${total}`, style: { background: "#eef2ff", color: "#4338ca" } },
              { label: "Percentage", val: `${p}%`,             style: { background: "#f3e8ff", color: "#7c3aed" } },
              { label: "Grade",      val: gi.grade,            style: { background: gi.light,  color: gi.color  } },
              { label: "Status",     val: "CERTIFIED ✓",       style: { background: "#d1fae5", color: "#065f46" } },
              { label: "Cert ID",    val: certId,              style: { background: "#fef3c7", color: "#92400e" } },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold" style={s.style}>
                <span className="text-xs font-normal opacity-60">{s.label}:</span>
                {s.val}
              </div>
            ))}
          </div>
        )}

        {/* ── Certificate Preview ── */}
        {result && (
          <div className="bg-slate-100 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 overflow-auto">
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-3 uppercase tracking-widest font-semibold">Preview</p>
            <div className="min-w-max">
              <CertTemplate user={user} result={result} certId={certId} />
            </div>
          </div>
        )}

        {/* ── Download controls ── */}
        {result && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <p className="text-sm font-bold text-slate-700 dark:text-white mb-4">Download Certificate</p>
            <div className="flex flex-wrap gap-3 items-center">
              <button onClick={downloadPDF} disabled={downloading}
                className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-5 py-3 rounded-xl font-semibold text-sm transition disabled:opacity-50">
                {downloading && dlType === "pdf"
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Generating…</>
                  : <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm4 18H6V4h7v5h5v11z"/></svg>Download PDF</>
                }
              </button>

              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
                {["png", "jpg", "jpeg"].map((fmt) => (
                  <button key={fmt} onClick={() => setImgFormat(fmt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                      imgFormat === fmt
                        ? "bg-white dark:bg-slate-600 text-indigo-700 dark:text-indigo-300 shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}>
                    {fmt}
                  </button>
                ))}
              </div>

              <button onClick={downloadImage} disabled={downloading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold text-sm transition disabled:opacity-50">
                {downloading && dlType === "img"
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Generating…</>
                  : <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>Download {imgFormat.toUpperCase()}</>
                }
              </button>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">Exported at 2× resolution for crisp print quality.</p>
          </div>
        )}

        {/* ── Info grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <p className="text-sm font-bold text-slate-700 dark:text-white mb-4">About This Certificate</p>
            <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
              {[
                "Issued by WisdomQuantums Solution Pvt. Ltd.",
                "Valid for lifetime — no expiry date.",
                "Contains Director's official authorization signature.",
                "Unique certificate ID for authenticity verification.",
                "Recognized for academic & professional portfolios.",
                "Minimum 50% score required to qualify.",
                "Available in PDF, PNG and JPEG formats.",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold mt-0.5">✓</span>{t}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
            <p className="text-sm font-bold text-slate-700 dark:text-white mb-4">About WisdomQuantums</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              WisdomQuantums Solution Pvt. Ltd. is a leading EdTech platform delivering Computer-Based Test (CBT)
              solutions to academic institutions across India. Our secure online examination portal ensures
              integrity, transparency, and real-time performance analytics for every candidate.
            </p>
            <div className="flex flex-wrap gap-2">
              {["CBT Platform", "MCQ Exams", "Real-time Analytics", "Secure & Proctored", "Certified Results", "AI Insights"].map((tag) => (
                <span key={tag} className="text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-500/30">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

      </div>
    </StudentLayout>
  );
}
