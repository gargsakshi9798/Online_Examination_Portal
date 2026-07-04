import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import StudentLayout from "../../components/common/StudentLayout";

/* ── individual check row ── */
function CheckRow({ no, label, sublabel, status, detail }) {
  return (
    <div className={`flex items-center gap-0 border-b border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 last:border-0 transition-colors ${
      status === "fail" ? "bg-red-50" : status === "ok" ? "bg-white" : "bg-white"
    }`}>
      {/* Number */}
      <div className={`w-10 self-stretch flex items-center justify-center text-xs font-bold shrink-0 border-r border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 ${
        status === "ok"      ? "bg-emerald-50 text-emerald-700"  :
        status === "fail"    ? "bg-red-50 text-red-600"           :
                               "bg-slate-50 dark:bg-slate-900 dark:bg-slate-900 text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500"
      }`}>
        {no}
      </div>
      {/* Label */}
      <div className="flex-1 px-4 py-3 min-w-0">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100 dark:text-slate-100">{label}</p>
        {sublabel && <p className={`text-xs mt-0.5 ${status === "fail" ? "text-red-500" : "text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500"}`}>{sublabel}</p>}
        {detail && <p className={`text-xs mt-0.5 ${status === "fail" ? "text-red-600" : "text-emerald-600"}`}>{detail}</p>}
      </div>
      {/* Status */}
      <div className="px-4 shrink-0">
        {status === "ok" && (
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-xs font-bold text-emerald-700">PASS</span>
          </div>
        )}
        {status === "fail" && (
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="text-xs font-bold text-red-600">FAIL</span>
          </div>
        )}
        {status === "loading" && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 border-2 border-[#1a237e] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Checking</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BrowserCheck() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const videoRef  = useRef(null);
  const streamRef = useRef(null);

  const [unauthorized, setUnauthorized] = useState(false);
  const [checks, setChecks]   = useState({ browser:"loading", fullscreen:"loading", network:"loading", camera:"loading", mic:"loading" });
  const [details, setDetails] = useState({ browser:"", fullscreen:"", network:"", camera:"", mic:"" });
  const [checking, setChecking] = useState(true);
  const [allReady, setAllReady] = useState(false);
  const [starting, setStarting] = useState(false);

  // Block browser back button on browser-check page
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Guard: must come from instructions page
  useEffect(() => {
    if (!location.state?.fromInstructions) {
      setUnauthorized(true);
    }
  }, []); // eslint-disable-line

  const setCheck  = (k, v) => setChecks((p)  => ({ ...p, [k]: v }));
  const setDetail = (k, v) => setDetails((p) => ({ ...p, [k]: v }));

  const runChecks = useCallback(async () => {
    setChecking(true);
    setAllReady(false);
    setStarting(false);
    setChecks({ browser:"loading", fullscreen:"loading", network:"loading", camera:"loading", mic:"loading" });
    setDetails({ browser:"", fullscreen:"", network:"", camera:"", mic:"" });

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;

    await new Promise((r) => setTimeout(r, 500));
    const browserOk = "fetch" in window && "Promise" in window && "localStorage" in window;
    setCheck("browser", browserOk ? "ok" : "fail");
    setDetail("browser", browserOk
      ? navigator.userAgent.includes("Edg") ? "Microsoft Edge — Supported"
        : navigator.userAgent.includes("Chrome") ? "Google Chrome — Fully Supported"
        : "Modern browser detected"
      : "Unsupported browser. Please use Chrome 90+ or Edge.");

    await new Promise((r) => setTimeout(r, 350));
    const fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    setCheck("fullscreen", fsOk ? "ok" : "fail");
    setDetail("fullscreen", fsOk ? "Fullscreen API available" : "Fullscreen not supported. Switch to Chrome/Edge.");

    await new Promise((r) => setTimeout(r, 350));
    const netOk = navigator.onLine;
    setCheck("network", netOk ? "ok" : "fail");
    setDetail("network", netOk ? "Internet connection active" : "No internet detected. Check your connection.");

    await new Promise((r) => setTimeout(r, 350));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCheck("camera", "ok");
      setCheck("mic",    "ok");
      setDetail("camera", "Camera access granted");
      setDetail("mic",    "Microphone access granted");
    } catch (err) {
      const msg = err?.name === "NotAllowedError"
        ? "Permission denied — allow in browser settings"
        : err?.name === "NotFoundError"
        ? "Device not found — connect camera/mic"
        : "Access failed — check browser settings";
      setCheck("camera", "fail");
      setCheck("mic",    "fail");
      setDetail("camera", msg);
      setDetail("mic",    "Microphone permission also required");
    }

    setChecking(false);
    setAllReady(true);
  }, []);

  useEffect(() => {
    runChecks();
    return () => { streamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []); // eslint-disable-line

  const allPassed  = Object.values(checks).every((v) => v === "ok");
  const anyFailed  = Object.values(checks).some((v) => v === "fail");
  const passCount  = Object.values(checks).filter((v) => v === "ok").length;

  const handleStart = async () => {
    setStarting(true);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    try {
      const el = document.documentElement;
      if (el.requestFullscreen)            await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch { /* ignore */ }
    navigate("/student/quiz", { state: { fromBrowserCheck: true } });
  };

  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

  const checkItems = [
    { key: "browser",    no: "01", label: "Browser Compatibility",   sublabel: "Chrome 90+ or Edge required" },
    { key: "fullscreen", no: "02", label: "Fullscreen API Support",  sublabel: "Required for exam security mode" },
    { key: "network",    no: "03", label: "Internet Connectivity",   sublabel: "Stable connection mandatory" },
    { key: "camera",     no: "04", label: "Webcam / Camera Access",  sublabel: "Required for candidate monitoring" },
    { key: "mic",        no: "05", label: "Microphone Access",       sublabel: "Required for audio proctoring" },
  ];

  // Unauthorized screen — direct URL access without going through instructions
  if (unauthorized) return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center px-4">
      <div className="bg-white border-t-4 border-red-600 shadow-xl p-10 text-center max-w-md w-full">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg className="w-9 h-9 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 15v2m0 0v2m0-2h2m-2 0H10m2-9V5a2 2 0 00-2-2H7a2 2 0 00-2 2v3m5 0h4m-4 0a2 2 0 00-2 2v5a2 2 0 002 2h4a2 2 0 002-2v-5a2 2 0 00-2-2m-4 0V8"/>
          </svg>
        </div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Examination System</p>
        <h2 className="text-2xl font-extrabold text-red-600 mb-2">Unauthorized Access</h2>
        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          You must read and accept the exam instructions before proceeding to the system check.
          <br /><br />
          <span className="font-semibold text-slate-700">Instructions → System Check → Exam</span>
        </p>
        <button
          onClick={() => navigate("/student/exam-instructions", { replace: true })}
          className="w-full py-3 bg-[#1a237e] hover:bg-[#283593] text-white font-bold text-sm uppercase tracking-wider transition"
        >
          ← Go to Instructions
        </button>
        <button
          onClick={() => navigate("/student/dashboard", { replace: true })}
          className="w-full mt-2 py-2.5 border border-slate-300 text-slate-600 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50 transition"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <StudentLayout>
      <div className="max-w-4xl mx-auto space-y-0">

        {/* ── Official Header ── */}
        <div className="bg-[#1a237e] text-white">
          <div className="bg-[#0d1b6e] px-6 py-2 flex items-center justify-between text-[11px] tracking-wide">
            <span className="opacity-70">EXAMINATION MANAGEMENT SYSTEM</span>
            <span className="opacity-70">{today}</span>
          </div>
          <div className="px-6 py-4 flex items-center gap-4">
            <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="logo" className="w-9 h-9 object-contain" />
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.15em] text-blue-200 uppercase">
                WisdomQuantums Solution Pvt. Ltd.
              </p>
              <h1 className="text-lg font-bold tracking-wide">SYSTEM READINESS CHECK</h1>
            </div>
            <div className="ml-auto hidden sm:flex items-center gap-2 bg-white/10 border border-white/20 rounded px-3 py-1.5">
              <div className={`w-2 h-2 rounded-full ${checking ? "bg-yellow-400 animate-pulse" : allPassed ? "bg-green-400" : "bg-red-400"}`} />
              <span className="text-xs font-semibold">
                {checking ? "Checking…" : allPassed ? "Ready" : `${passCount}/5 Passed`}
              </span>
            </div>
          </div>
          {/* Step indicator */}
          <div className="bg-[#283593] px-6 py-2 flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2 opacity-60">
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">✓</div>
              <span>Instructions Read</span>
            </div>
            <div className="h-px w-6 bg-white/30" />
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center text-[10px] font-bold text-yellow-900">2</div>
              <span className="font-semibold text-yellow-300">System Check</span>
            </div>
            <div className="h-px w-6 bg-white/30" />
            <div className="flex items-center gap-2 opacity-40">
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold">3</div>
              <span>Examination</span>
            </div>
          </div>
        </div>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-5 border border-t-0 border-slate-300 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600 bg-white">

          {/* Left: Checks Table */}
          <div className="md:col-span-3 border-r border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700">
            {/* Table header */}
            <div className="grid grid-cols-[40px_1fr_100px] bg-slate-100 border-b border-slate-300 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600">
              <div className="px-3 py-2.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider border-r border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 text-center">#</div>
              <div className="px-4 py-2.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">Check Parameter</div>
              <div className="px-4 py-2.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider text-center">Status</div>
            </div>

            {checkItems.map((c) => (
              <CheckRow
                key={c.key}
                no={c.no}
                label={c.label}
                sublabel={c.sublabel}
                status={checks[c.key]}
                detail={details[c.key]}
              />
            ))}

            {/* Result bar */}
            {allReady && (
              <div className={`px-5 py-4 border-t-2 flex items-center gap-3 ${
                allPassed ? "border-emerald-600 bg-emerald-50" : "border-red-600 bg-red-50"
              }`}>
                <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${allPassed ? "bg-emerald-600" : "bg-red-600"}`}>
                  {allPassed
                    ? <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                    : <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  }
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${allPassed ? "text-emerald-800" : "text-red-800"}`}>
                    {allPassed ? `All ${passCount} checks passed — System Ready` : `${passCount} of 5 checks passed — Action Required`}
                  </p>
                  <p className={`text-xs mt-0.5 ${allPassed ? "text-emerald-600" : "text-red-600"}`}>
                    {allPassed
                      ? "Your system meets all requirements. You may proceed to the examination."
                      : "Resolve the failed checks above, then click Retry Checks."}
                  </p>
                </div>
                {anyFailed && (
                  <button onClick={runChecks}
                    className="shrink-0 flex items-center gap-1.5 bg-[#1a237e] text-white text-xs font-semibold px-3 py-2 hover:bg-[#283593] transition">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Retry Checks
                  </button>
                )}
              </div>
            )}

            {/* Camera fix guide */}
            {allReady && (checks.camera === "fail" || checks.mic === "fail") && (
              <div className="px-5 py-4 bg-amber-50 border-t border-amber-200">
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">
                  📷 How to Allow Camera &amp; Microphone
                </p>
                <ol className="text-xs text-amber-800 space-y-1.5 list-none">
                  {[
                    "Click the 🔒 lock icon in the browser's address bar",
                    "Find 'Camera' and 'Microphone' in the permissions list",
                    "Change both settings from 'Block' to 'Allow'",
                    "Click 'Retry Checks' button above to re-verify",
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-4 h-4 bg-amber-300 text-amber-900 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Right: Camera + Actions */}
          <div className="md:col-span-2 flex flex-col">
            {/* Camera section title */}
            <div className="px-5 py-3 bg-slate-100 border-b border-slate-300 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600 flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 uppercase tracking-widest">Live Camera Feed</p>
              {checks.camera === "ok" && (
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-bold text-red-600 uppercase">Live</span>
                </div>
              )}
            </div>

            {/* Video feed */}
            <div className="relative bg-slate-900 aspect-video">
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />

              {checks.camera !== "ok" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    checks.camera === "loading" ? "bg-slate-700 animate-pulse" : "bg-red-900/50"
                  }`}>
                    <svg className="w-7 h-7 text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.26a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/>
                      {checks.camera === "fail" && <line x1="3" y1="3" x2="21" y2="21" strokeWidth={1.5}/>}
                    </svg>
                  </div>
                  <p className="text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs">
                    {checks.camera === "loading" ? "Requesting camera access…" : "Camera access required"}
                  </p>
                  {checks.camera === "fail" && (
                    <button onClick={runChecks}
                      className="bg-[#1a237e] hover:bg-[#283593] text-white text-xs font-semibold px-4 py-2 transition">
                      Allow &amp; Retry
                    </button>
                  )}
                </div>
              )}

              {/* Candidate name overlay */}
              {checks.camera === "ok" && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
                  <p className="text-white text-xs font-semibold truncate">Candidate: Verified ✓</p>
                </div>
              )}
            </div>

            {/* Mic indicator */}
            <div className={`px-5 py-3 border-t border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 flex items-center gap-3 ${
              checks.mic === "ok" ? "bg-emerald-50" : checks.mic === "fail" ? "bg-red-50" : "bg-slate-50"
            }`}>
              <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                checks.mic === "ok" ? "bg-emerald-500" : checks.mic === "fail" ? "bg-red-500" : "bg-slate-300"
              }`}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200 dark:text-slate-200">Microphone</p>
                <p className={`text-[10px] ${checks.mic === "ok" ? "text-emerald-600" : checks.mic === "fail" ? "text-red-500" : "text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500"}`}>
                  {checks.mic === "ok" ? "Active — Audio proctoring enabled" : checks.mic === "fail" ? "Blocked — Allow in browser settings" : "Checking…"}
                </p>
              </div>
              {checks.mic === "ok" && (
                <div className="ml-auto flex gap-0.5 items-end h-5">
                  {[2,4,3,5,2,4,3].map((h, i) => (
                    <div key={i} className={`w-1 bg-emerald-400 rounded-sm`}
                      style={{ height: `${h * 4}px`, animation: `micBar 0.8s ${i * 0.1}s ease-in-out infinite alternate` }} />
                  ))}
                </div>
              )}
            </div>

            {/* Loading */}
            {checking && (
              <div className="px-5 py-4 bg-[#e8eaf6] border-t border-slate-200 dark:border-slate-700 dark:border-slate-700 dark:border-slate-700 flex items-center gap-3">
                <div className="w-6 h-6 border-2 border-[#1a237e] border-t-transparent rounded-full animate-spin shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#1a237e]">Verifying system requirements…</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">Please allow all permissions when prompted</p>
                </div>
              </div>
            )}

            {/* Start button area */}
            <div className="p-5 border-t-2 border-[#1a237e] bg-[#f5f5f5] mt-auto space-y-2.5">
              <button
                onClick={handleStart}
                disabled={!allPassed || starting}
                className={`w-full py-3.5 font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  allPassed && !starting
                    ? "bg-[#1a237e] hover:bg-[#283593] text-white shadow-lg"
                    : "bg-slate-300 text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 cursor-not-allowed"
                }`}
              >
                {starting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Entering Fullscreen…
                  </>
                ) : allPassed ? (
                  "▶  Enter Fullscreen & Start Exam"
                ) : (
                  "✗  Fix All Issues to Proceed"
                )}
              </button>
              <button
                onClick={() => navigate("/student/exam-instructions")}
                className="w-full py-2.5 border border-slate-400 text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 dark:text-slate-600 dark:text-slate-300 dark:text-slate-600 text-xs font-semibold uppercase tracking-wider hover:bg-slate-200 transition"
              >
                ← Back to Instructions
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border border-t-0 border-slate-300 dark:border-slate-600 dark:border-slate-600 dark:border-slate-600 bg-[#f5f5f5] px-6 py-2.5 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
          <span>© 2026 WisdomQuantums Solution Pvt. Ltd. | Secure CBT Platform</span>
          <span>All system checks are mandatory before examination</span>
        </div>

        <style>{`
          @keyframes micBar {
            from { opacity: 0.4; transform: scaleY(0.5); }
            to   { opacity: 1;   transform: scaleY(1); }
          }
        `}</style>
      </div>
    </StudentLayout>
  );
}
