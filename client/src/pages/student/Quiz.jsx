import { useEffect, useState, useCallback, useRef, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import { getQuizQuestions, submitQuiz, logViolation } from "../../services/studentService";
import { AuthContext } from "../../context/AuthContext";

const EXAM_SESSION_ID = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const SOCKET_URL      = "http://localhost:5000";
const WARN_SECS       = 5;

/* -- Security Warning Overlay ---------------------------------------------- */
function WarningOverlay({ type, countdown, onReturn }) {
  const cfg = {
    fullscreen: { title: "FULLSCREEN EXITED",      sub: "Return to fullscreen immediately.",          color: "bg-amber-600", btn: "Return to Fullscreen" },
    network:    { title: "NETWORK CONNECTION LOST", sub: "Reconnect immediately.",                     color: "bg-red-700",   btn: "I Am Reconnected"    },
    visibility: { title: "TAB SWITCH DETECTED",     sub: "Switching tabs violates exam rules.",        color: "bg-red-700",   btn: "Return to Exam"      },
  };
  const c = cfg[type] || cfg.fullscreen;
  const circ = 2 * Math.PI * 32;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md shadow-2xl overflow-hidden border-2 border-red-600">
        <div className={`${c.color} px-6 py-4 text-white`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              </svg>
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-white/70 uppercase">Security Alert</p>
              <h2 className="text-base font-extrabold tracking-wide">{c.title}</h2>
            </div>
          </div>
        </div>
        <div className="p-6 text-center">
          <p className="text-slate-600 dark:text-white text-sm leading-relaxed mb-6">{c.sub}</p>
          <div className="relative w-24 h-24 mx-auto mb-4">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="32" fill="none" stroke="#fee2e2" strokeWidth="5"/>
              <circle cx="36" cy="36" r="32" fill="none" stroke="#dc2626" strokeWidth="5"
                strokeLinecap="round" strokeDasharray={circ}
                strokeDashoffset={circ * (1 - countdown / WARN_SECS)}
                style={{ transition: "stroke-dashoffset 1s linear" }}/>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-red-600">{countdown}</span>
              <span className="text-[9px] text-slate-400 dark:text-white uppercase font-bold">seconds</span>
            </div>
          </div>
          <p className="text-red-600 text-xs font-semibold mb-5">Auto-submit in {countdown}s</p>
          <button onClick={onReturn} className="w-full py-3 bg-[#1a237e] hover:bg-[#283593] text-white font-bold text-sm uppercase tracking-wider transition">
            {c.btn}
          </button>
        </div>
      </div>
    </div>
  );
}

/* -- Submit Toast ----------------------------------------------------------- */
function SubmitToast() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm shadow-2xl border-t-4 border-emerald-600">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p className="text-[11px] font-bold text-slate-400 dark:text-white uppercase tracking-widest mb-2">Examination System</p>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white mb-1">Test Submitted Successfully</h2>
          <p className="text-slate-500 dark:text-slate-200 text-sm">Your responses have been recorded. Please wait…</p>
          <div className="mt-5 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div className="h-1.5 bg-emerald-500 rounded-full" style={{ animation: "shrinkBar 2.4s linear forwards" }}/>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -- Confirm Modal ---------------------------------------------------------- */
function ConfirmModal({ answered, marked, total, onConfirm, onCancel }) {
  const unanswered    = total - answered;
  const markedCount   = marked.filter(Boolean).length;
  const completePct   = Math.round((answered / total) * 100);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md shadow-2xl border-t-4 border-[#1a237e] overflow-hidden">
        <div className="bg-[#1a237e] px-5 py-3 flex items-center gap-3">
          <svg className="w-5 h-5 text-yellow-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
          <p className="text-white font-bold text-sm tracking-wide uppercase">Confirm Final Submission</p>
        </div>
        <div className="p-6">
          {/* Progress ring */}
          <div className="flex items-center gap-5 mb-5 bg-slate-50 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="30" fill="none" stroke="#e2e8f0" strokeWidth="6"/>
                <circle cx="36" cy="36" r="30" fill="none" stroke="#16a34a" strokeWidth="6"
                  strokeLinecap="round" strokeDasharray={2 * Math.PI * 30}
                  strokeDashoffset={2 * Math.PI * 30 * (1 - completePct / 100)}
                  style={{ transition: "stroke-dashoffset 0.6s ease" }}/>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-slate-800 dark:text-white">{completePct}%</span>
                <span className="text-[9px] text-slate-400 dark:text-white uppercase">Done</span>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-200">Total Questions</span>
                <span className="font-bold text-slate-800 dark:text-white">{total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-emerald-600 font-medium">? Answered</span>
                <span className="font-bold text-emerald-700">{answered}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-red-500 font-medium">? Unanswered</span>
                <span className="font-bold text-red-600">{unanswered}</span>
              </div>
              {markedCount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-amber-600 font-medium">?? Marked</span>
                  <span className="font-bold text-amber-700">{markedCount}</span>
                </div>
              )}
            </div>
          </div>
          {unanswered > 0 && (
            <div className="bg-amber-50 border-l-4 border-amber-500 px-4 py-3 mb-4 rounded-r">
              <p className="text-amber-800 text-xs font-semibold">
                ? {unanswered} unanswered question{unanswered > 1 ? "s" : ""} will carry zero marks.
              </p>
            </div>
          )}
          {markedCount > 0 && (
            <div className="bg-blue-50 border-l-4 border-blue-400 px-4 py-3 mb-4 rounded-r">
              <p className="text-blue-800 text-xs font-semibold">
                ?? {markedCount} question{markedCount > 1 ? "s" : ""} marked for review — answers will still be counted.
              </p>
            </div>
          )}
          <p className="text-slate-500 dark:text-slate-200 text-xs leading-relaxed mb-5">
            Once submitted, your answers <strong>cannot be changed</strong>. Are you sure you want to submit?
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={onCancel}
              className="py-3 border-2 border-slate-300 dark:border-slate-600 text-slate-600 dark:text-white text-sm font-semibold uppercase tracking-wide hover:bg-slate-50 dark:hover:bg-slate-700 transition rounded">
              ? Review Answers
            </button>
            <button onClick={onConfirm}
              className="py-3 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold uppercase tracking-wide transition rounded shadow">
              Submit Paper
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -- Palette Button ---------------------------------------------------------
   States: current | answered+marked | marked | answered | unanswered       */
function PaletteBtn({ idx, current, answered, isMarked, onClick }) {
  let cls = "";
  if (idx === current)              cls = "bg-[#1a237e] text-white border-[#1a237e] ring-2 ring-[#1a237e]/40 scale-110 z-10";
  else if (answered && isMarked)    cls = "bg-violet-600 text-white border-violet-700";
  else if (isMarked)                cls = "bg-amber-400 text-white border-amber-500";
  else if (answered)                cls = "bg-emerald-600 text-white border-emerald-700";
  else                              cls = "bg-white text-slate-600 dark:text-white border-slate-300 dark:border-slate-600 hover:border-[#1a237e] hover:text-[#1a237e]";
  return (
    <button onClick={() => onClick(idx)}
      className={`w-full aspect-square flex items-center justify-center text-[11px] font-bold border-2 transition-all duration-150 rounded-sm relative ${cls}`}>
      {idx + 1}
    </button>
  );
}

/* -- Main Quiz Component ---------------------------------------------------- */
function Quiz() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const [questions,   setQuestions]   = useState([]);
  const [answers,     setAnswers]     = useState([]);
  const [current,     setCurrent]     = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [timeLeft,    setTimeLeft]    = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [warning,     setWarning]     = useState(null);
  const [countdown,   setCountdown]   = useState(WARN_SECS);
  const [showToast,   setShowToast]   = useState(false);
  const [marked,      setMarked]      = useState([]);
  const [paletteOpen, setPaletteOpen] = useState(false); // mobile palette toggle
  const [submitting,  setSubmitting]  = useState(false); // loading during submission
  const [netError,    setNetError]    = useState("");    // network error message
  const examStartRef  = useRef(Date.now()); // track exam start time

  const doneRef      = useRef(false);
  const answersRef   = useRef([]);
  const warnRef      = useRef(null);
  const warnTimerRef = useRef(null);
  const examTimerRef = useRef(null);
  const liveCamRef   = useRef(null);
  const socketRef       = useRef(null);
  const localStreamRef  = useRef(null);
  const peerConnsRef    = useRef({});
  const [camGranted, setCamGranted] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => { answersRef.current = answers; }, [answers]);

  // Guard: must come from browser check — show Unauthorized screen instead of redirecting
  useEffect(() => {
    if (!location.state?.fromBrowserCheck) {
      setUnauthorized(true);
    }
  }, []); // eslint-disable-line

  // Block browser back button during exam
  useEffect(() => {
    if (unauthorized) return;
    // Push a duplicate entry so back button stays on this page
    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      if (!doneRef.current) {
        // Push again to block the back navigation
        window.history.pushState(null, "", window.location.href);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [unauthorized]);

  // Load questions
  useEffect(() => {
    getQuizQuestions()
      .then((data) => {
        if (!data.length) { setError("No questions available."); return; }
        setQuestions(data);
        setAnswers(new Array(data.length).fill(""));
        setMarked(new Array(data.length).fill(false));
        answersRef.current = new Array(data.length).fill("");
        setTimeLeft(data.length * 60);
        logViolation(EXAM_SESSION_ID, "exam_start", `${data.length} questions loaded`);
      })
      .catch(() => setError("Failed to load examination. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  /* -- Submit handlers ----------------------------------------------------- */
  const doSubmit = useCallback(async () => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearInterval(examTimerRef.current);
    clearInterval(warnTimerRef.current);
    setWarning(null);
    setSubmitting(true);
    setNetError("");
    logViolation(EXAM_SESSION_ID, "exam_submit", "Auto/timer submission");
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
    try {
      const elapsed = Math.floor((Date.now() - examStartRef.current) / 1000);
      const result = await submitQuiz(answersRef.current, elapsed);
      setSubmitting(false);
      setShowToast(true);
      setTimeout(() => navigate("/student/result", { state: { result, timeTaken: elapsed } }), 2600);
    } catch (err) {
      setSubmitting(false);
      doneRef.current = false;
      const msg = !navigator.onLine
        ? "No internet connection. Please reconnect and try again."
        : err?.response?.status === 429
          ? "Too many submissions. Please wait a moment."
          : err?.response?.data?.message || "Submission failed. Please try again.";
      setNetError(msg);
    }
  }, [navigate]);

  const handleManualSubmit = useCallback(async () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setShowConfirm(false);
    setSubmitting(true);
    setNetError("");
    clearInterval(examTimerRef.current);
    clearInterval(warnTimerRef.current);
    logViolation(EXAM_SESSION_ID, "exam_submit", "Manual submission");
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
    try {
      const elapsed = Math.floor((Date.now() - examStartRef.current) / 1000);
      const result = await submitQuiz(answersRef.current, elapsed);
      setSubmitting(false);
      setShowToast(true);
      setTimeout(() => navigate("/student/result", { state: { result, timeTaken: elapsed } }), 2600);
    } catch (err) {
      setSubmitting(false);
      doneRef.current = false;
      const msg = !navigator.onLine
        ? "No internet connection. Please reconnect and try again."
        : err?.response?.status === 429
          ? "Too many submissions. Please wait a moment."
          : err?.response?.data?.message || "Submission failed. Please try again.";
      setNetError(msg);
      setShowConfirm(false);
    }
  }, [navigate]);

  /* -- Countdown timer ----------------------------------------------------- */
  useEffect(() => {
    if (!questions.length || timeLeft <= 0) return;
    examTimerRef.current = setInterval(() => {
      setTimeLeft((p) => { if (p <= 1) { clearInterval(examTimerRef.current); doSubmit(); return 0; } return p - 1; });
    }, 1000);
    return () => clearInterval(examTimerRef.current);
  }, [questions.length, doSubmit]); // eslint-disable-line

  /* -- Security: violations ------------------------------------------------ */
  const startWarn = useCallback((type) => {
    if (doneRef.current || warnRef.current === type) return;
    clearInterval(warnTimerRef.current);
    warnRef.current = type;
    setWarning(type);
    setCountdown(WARN_SECS);
    const violationMap = { fullscreen: "fullscreen_exit", network: "network_drop", visibility: "tab_switch" };
    if (violationMap[type]) logViolation(EXAM_SESSION_ID, violationMap[type], "");
    let t = WARN_SECS;
    warnTimerRef.current = setInterval(() => {
      t -= 1; setCountdown(t);
      if (t <= 0) { clearInterval(warnTimerRef.current); doSubmit(); }
    }, 1000);
  }, [doSubmit]);

  const clearWarn = useCallback(() => {
    clearInterval(warnTimerRef.current);
    warnRef.current = null;
    setWarning(null);
    setCountdown(WARN_SECS);
  }, []);

  useEffect(() => {
    if (!questions.length) return;

    const isInFullscreen = () =>
      !!(document.fullscreenElement || document.webkitFullscreenElement);

    const handleFsChange = () => {
      if (doneRef.current) return;
      if (!isInFullscreen()) {
        startWarn("fullscreen");
      } else {
        // User successfully returned to fullscreen — clear the warning
        if (warnRef.current === "fullscreen") clearWarn();
      }
    };

    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);

    // Polling fallback — some browsers don't fire fullscreenchange reliably
    const pollInterval = setInterval(() => {
      if (doneRef.current) return;
      if (!isInFullscreen() && warnRef.current !== "fullscreen") {
        startWarn("fullscreen");
      }
    }, 1000);

    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
      clearInterval(pollInterval);
    };
  }, [questions.length, startWarn, clearWarn]);

  useEffect(() => {
    if (!questions.length) return;
    window.addEventListener("offline",  () => { if (!doneRef.current) startWarn("network"); });
    window.addEventListener("online",   () => clearWarn());
    return () => { window.removeEventListener("offline", startWarn); window.removeEventListener("online", clearWarn); };
  }, [questions.length, startWarn, clearWarn]);

  useEffect(() => {
    if (!questions.length) return;
    const vis = () => { if (doneRef.current) return; if (document.hidden) startWarn("visibility"); else clearWarn(); };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [questions.length, startWarn, clearWarn]);

  useEffect(() => {
    if (!questions.length) return;
    const unload = (e) => { if (!doneRef.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", unload);
    return () => window.removeEventListener("beforeunload", unload);
  }, [questions.length]);

  useEffect(() => {
    if (!questions.length) return;
    const handleCopy = (e) => { if (!doneRef.current) { e.preventDefault(); logViolation(EXAM_SESSION_ID, "copy_attempt", "Ctrl+C"); } };
    const handleContextMenu = (e) => { if (!doneRef.current) { e.preventDefault(); logViolation(EXAM_SESSION_ID, "right_click", ""); } };
    const handleKeyDown = (e) => {
      if (doneRef.current) return;
      const blocked = [{ key: "F12" },{ ctrl:true, key:"u" },{ ctrl:true, key:"i" },{ ctrl:true, key:"j" },{ ctrl:true, key:"s" },{ ctrl:true, shift:true, key:"i" },{ ctrl:true, shift:true, key:"c" },{ alt:true, key:"Tab" }];
      if (blocked.find((b) => (!b.ctrl||e.ctrlKey) && (!b.shift||e.shiftKey) && (!b.alt||e.altKey) && (!b.key||(e.key===b.key)))) {
        e.preventDefault(); logViolation(EXAM_SESSION_ID, "keyboard_shortcut", e.key);
      }
    };
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", (e) => { if (!doneRef.current) e.preventDefault(); });
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [questions.length]);

  /* -- WebRTC camera ------------------------------------------------------- */
  useEffect(() => {
    if (!questions.length || !user) return;
    const socket = io(SOCKET_URL, { transports: ["websocket"] });
    socketRef.current = socket;
    const ICE_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] };

    navigator.mediaDevices?.getUserMedia({ video: { width:320, height:240, frameRate:15 }, audio:false })
      .then(async (stream) => {
        localStreamRef.current = stream;
        if (liveCamRef.current) liveCamRef.current.srcObject = stream;
        setCamGranted(true);
        socket.emit("student:join", { studentId: user._id || user.id, studentName: user.name || user.username, username: user.username });
        socket.emit("student:camera-status", { hasCamera: true, studentId: user._id || user.id, username: user.username });
        const pc = new RTCPeerConnection(ICE_CONFIG);
        peerConnsRef.current["broadcast"] = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        pc.onicecandidate = ({ candidate }) => { if (candidate) socket.emit("webrtc:ice-candidate", { targetSocketId: "admin-room", candidate }); };
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit("webrtc:offer-broadcast", { offer, studentId: user._id || user.id, studentName: user.name || user.username, username: user.username });
        socket.on("webrtc:answer", async ({ answer }) => {
          const conn = peerConnsRef.current["broadcast"];
          if (conn && conn.signalingState !== "stable") { try { await conn.setRemoteDescription(new RTCSessionDescription(answer)); } catch {} }
        });
      })
      .catch(() => {
        setCamGranted(false);
        socket.emit("student:join", { studentId: user._id || user.id, studentName: user.name || user.username, username: user.username });
        socket.emit("student:camera-status", { hasCamera: false, studentId: user._id || user.id, username: user.username });
      });

    socket.on("webrtc:ice-candidate", async ({ candidate }) => {
      const pc = peerConnsRef.current["broadcast"];
      if (pc && candidate) { try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); } catch {} }
    });
    return () => {
      Object.values(peerConnsRef.current).forEach((pc) => pc.close());
      peerConnsRef.current = {};
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
      socket.disconnect();
    };
  }, [questions.length, user]); // eslint-disable-line

  const returnFs = async () => {
    // Sirf fullscreen request karo — clearWarn() nahi call karna yahan.
    // fullscreenchange event khud fire hoga aur tab clearWarn() call hogi
    // jab actually fullscreen restore ho jayega. Agar user cancel kare toh
    // warning countdown continue rahega aur auto-submit hoga.
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch { /* ignore */ }
    // NOTE: clearWarn() intentionally removed — fullscreenchange event handles it
  };

  /* -- Helpers ------------------------------------------------------------- */
  const toggleMark  = (i) => setMarked((p) => { const n = [...p]; n[i] = !n[i]; return n; });
  const selectAnswer = (opt) => { const u = [...answers]; u[current] = opt; setAnswers(u); };
  const clearAnswer  = () => { const u = [...answers]; u[current] = ""; setAnswers(u); };
  const jumpTo       = (i) => { setCurrent(i); setPaletteOpen(false); };

  const fmt        = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const answered   = answers.filter(Boolean).length;
  const unanswered = questions.length - answered;
  const markedCt   = marked.filter(Boolean).length;
  const urgent     = timeLeft > 0 && timeLeft <= 60;
  const totalTime  = questions.length * 60;
  const timePct    = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  const donePct    = questions.length > 0 ? Math.round((answered / questions.length) * 100) : 0;
  const labels     = ["A", "B", "C", "D", "E"];
  const today      = new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });

  /* -- Loading / error screens --------------------------------------------- */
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
          You are not authorized to access the examination directly. Please follow the proper exam flow:
          <br /><br />
          <span className="font-semibold text-slate-700">Instructions → System Check → Exam</span>
        </p>
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6 text-xs text-red-700 text-left space-y-1">
          <p className="font-bold">Why am I seeing this?</p>
          <p>• You may have refreshed the exam page</p>
          <p>• You pressed the browser back button</p>
          <p>• You tried to access the exam URL directly</p>
        </div>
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

  if (loading) return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
      <div className="bg-white border border-slate-200 dark:border-slate-700 shadow-md p-10 text-center max-w-sm w-full">
        <div className="w-12 h-12 border-4 border-[#1a237e] border-t-transparent rounded-full animate-spin mx-auto mb-4"/>
        <p className="text-[11px] font-bold text-slate-400 dark:text-white uppercase tracking-widest mb-1">Examination System</p>
        <p className="text-slate-700 dark:text-white font-semibold">Loading examination paper…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center px-4">
      <div className="bg-white border-t-4 border-red-600 shadow-md p-8 text-center max-w-sm w-full">
        <svg className="w-10 h-10 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
        <p className="text-slate-800 dark:text-white font-bold mb-2">Unable to Load Examination</p>
        <p className="text-slate-500 dark:text-slate-200 text-sm mb-5">{error}</p>
        <button onClick={() => navigate("/student/dashboard")} className="w-full py-2.5 bg-[#1a237e] text-white font-semibold text-sm uppercase tracking-wider hover:bg-[#283593] transition">
          Return to Dashboard
        </button>
      </div>
    </div>
  );

  const q = questions[current];

  return (
    <>
      <style>{`
        @keyframes shrinkBar { from { width:100% } to { width:0% } }
        @keyframes timerPulse { 0%,100%{opacity:1} 50%{opacity:.6} }
        .timer-urgent { animation: timerPulse 0.8s ease-in-out infinite; }
      `}</style>

      {showToast && <SubmitToast />}

      {/* -- Loading Screen During Submission -- */}
      {submitting && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm shadow-2xl border-t-4 border-[#1a237e] overflow-hidden">
            <div className="bg-[#1a237e] px-5 py-3">
              <p className="text-white font-bold text-sm uppercase tracking-wide">Submitting Examination</p>
            </div>
            <div className="p-8 text-center">
              <div className="relative w-20 h-20 mx-auto mb-5">
                <div className="w-20 h-20 border-4 border-slate-100 dark:border-slate-700 rounded-full"/>
                <div className="absolute inset-0 w-20 h-20 border-4 border-[#1a237e] border-t-transparent rounded-full animate-spin"/>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-8 h-8 text-[#1a237e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
              </div>
              <p className="text-slate-800 dark:text-white font-bold text-lg mb-1">Saving Your Answers…</p>
              <p className="text-slate-500 dark:text-slate-200 text-sm">Please do not close this window or navigate away.</p>
              <div className="mt-4 flex justify-center gap-1.5">
                {[0,1,2].map((i) => (
                  <div key={i} className="w-2 h-2 bg-[#1a237e] rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}/>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* -- Network / Submission Error Notification -- */}
      {netError && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9998] w-full max-w-md px-4">
          <div className="bg-red-600 text-white rounded-xl shadow-2xl px-5 py-4 flex items-start gap-4 animate-slide-up">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">Submission Failed</p>
              <p className="text-red-100 text-xs mt-0.5">{netError}</p>
              <button
                onClick={() => { setNetError(""); setShowConfirm(true); }}
                className="mt-2 bg-white text-red-600 text-xs font-bold px-4 py-1.5 rounded-lg hover:bg-red-50 transition">
                Try Again
              </button>
            </div>
            <button onClick={() => setNetError("")} className="text-white/70 hover:text-white text-xl leading-none shrink-0">×</button>
          </div>
        </div>
      )}
      {warning && !doneRef.current && (
        <WarningOverlay type={warning} countdown={countdown} onReturn={warning === "fullscreen" ? returnFs : clearWarn}/>
      )}
      {showConfirm && (
        <ConfirmModal
          answered={answered} marked={marked} total={questions.length}
          onConfirm={handleManualSubmit} onCancel={() => setShowConfirm(false)}
        />
      )}

      {/* -- Mobile Palette Overlay ------------------------------------------- */}
      {paletteOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setPaletteOpen(false)}/>
          <div className="relative ml-auto w-72 h-full bg-white flex flex-col shadow-2xl animate-slide-in">
            <div className="bg-[#1a237e] px-4 py-3 flex items-center justify-between">
              <p className="text-white text-sm font-bold uppercase tracking-widest">Question Palette</p>
              <button onClick={() => setPaletteOpen(false)} className="text-white/70 hover:text-white text-xl leading-none">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {/* Legend */}
              <div className="grid grid-cols-2 gap-1.5 mb-3">
                {[
                  { cls: "bg-[#1a237e]",    label: "Current"          },
                  { cls: "bg-emerald-600",   label: "Answered"         },
                  { cls: "bg-amber-400",     label: "Marked"           },
                  { cls: "bg-violet-600",    label: "Answered+Marked"  },
                  { cls: "bg-white border border-slate-400", label: "Unanswered" },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-sm shrink-0 ${l.cls}`}/>
                    <span className="text-[10px] text-slate-600 dark:text-slate-200">{l.label}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((_, i) => (
                  <PaletteBtn key={i} idx={i} current={current}
                    answered={!!answers[i]} isMarked={marked[i]} onClick={jumpTo}/>
                ))}
              </div>
            </div>
            <div className="p-3 border-t">
              <button onClick={() => { setPaletteOpen(false); setShowConfirm(true); }}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-widest transition rounded">
                Submit Examination
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-screen bg-[#f5f5f5] flex flex-col select-none">

        {/* -- Top Header ------------------------------------------------------ */}
        <div className="bg-[#1a237e] text-white shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between py-2.5 gap-3">
              {/* Branding */}
              <div className="flex items-center gap-3 min-w-0">
                <img src="/logo.png" alt="logo" className="w-8 h-8 object-contain shrink-0 opacity-90"/>
                <div className="min-w-0 hidden sm:block">
                  <p className="text-[10px] text-blue-200 uppercase tracking-widest truncate">WisdomQuantums</p>
                  <p className="text-xs font-bold tracking-wide">ONLINE EXAMINATION</p>
                </div>
              </div>

              {/* -- Countdown Timer --------------------------------------- */}
              <div className={`flex flex-col items-center px-5 py-1.5 border ${
                urgent ? "border-red-400 bg-red-600 timer-urgent" : "border-white/30 bg-[#283593]"
              }`}>
                <p className="text-[9px] font-bold uppercase tracking-widest text-white/70">Time Remaining</p>
                <p className={`text-2xl font-extrabold tracking-widest font-mono ${urgent ? "text-white" : "text-yellow-300"}`}>
                  {fmt(timeLeft)}
                </p>
              </div>

              {/* Candidate info */}
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded border-2 border-white/40 overflow-hidden bg-indigo-800 flex items-center justify-center">
                    {user?.profilePhoto
                      ? <img src={user.profilePhoto} alt="candidate" className="w-full h-full object-cover"/>
                      : <span className="text-white text-xs font-extrabold">{(user?.name||user?.username||"S").split(" ").map((n)=>n[0]).join("").toUpperCase().slice(0,2)}</span>}
                  </div>
                  <p className="text-[8px] text-blue-300 uppercase tracking-wider">Photo</p>
                </div>
                <div className="h-10 w-px bg-white/20"/>
                <div className="flex flex-col items-center gap-1">
                  <div className="relative w-14 h-10 rounded border-2 border-white/40 overflow-hidden bg-slate-900">
                    <video ref={liveCamRef} autoPlay muted playsInline className="w-full h-full object-cover"/>
                    <div className="absolute top-0.5 left-0.5 bg-black/60 rounded px-1 py-0.5">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"/>
                    </div>
                  </div>
                  <p className="text-[8px] text-blue-300 uppercase tracking-wider">Live</p>
                </div>
                <div className="text-right min-w-0">
                  <p className="text-[10px] text-blue-200 uppercase tracking-wider">Candidate</p>
                  <p className="text-xs font-bold truncate max-w-[100px]">{user?.name || user?.username}</p>
                  <p className="text-[10px] text-blue-300">{today}</p>
                </div>
              </div>
            </div>
          </div>

          {/* -- Timer Progress Bar ---------------------------------------- */}
          <div className="h-1.5 bg-[#0d1b6e]">
            <div className={`h-1.5 transition-all duration-1000 ${
              urgent ? "bg-red-400" : timePct > 50 ? "bg-yellow-400" : "bg-orange-400"
            }`} style={{ width: `${timePct}%` }}/>
          </div>
        </div>

        {/* -- Stats Bar ------------------------------------------------------- */}
        <div className="bg-white border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 flex-wrap">
            {/* Question indicator */}
            <div className="flex items-center gap-2 bg-[#e8eaf6] px-3 py-1.5 rounded-lg">
              <span className="text-[10px] font-bold text-[#1a237e] uppercase tracking-wider">Question</span>
              <span className="text-sm font-extrabold text-[#1a237e]">{current + 1}</span>
              <span className="text-[10px] text-slate-400 dark:text-white">/ {questions.length}</span>
            </div>
            {/* Answered */}
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"/>
              <span className="text-xs font-semibold text-emerald-700">Answered: <strong>{answered}</strong></span>
            </div>
            {/* Unanswered */}
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0"/>
              <span className="text-xs font-semibold text-red-600">Unanswered: <strong>{unanswered}</strong></span>
            </div>
            {/* Marked */}
            {markedCt > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"/>
                <span className="text-xs font-semibold text-amber-700">Marked: <strong>{markedCt}</strong></span>
              </div>
            )}
            {/* Progress bar inline */}
            <div className="flex-1 min-w-[120px] hidden sm:flex items-center gap-2">
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${donePct}%` }}/>
              </div>
              <span className="text-[10px] font-bold text-slate-500 dark:text-white whitespace-nowrap">{donePct}%</span>
            </div>
            {/* Mobile palette toggle */}
            <button onClick={() => setPaletteOpen(true)}
              className="lg:hidden ml-auto flex items-center gap-1.5 bg-[#1a237e] text-white text-xs font-semibold px-3 py-1.5 rounded-lg">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
              Palette
            </button>
          </div>
        </div>

        {/* -- Body ------------------------------------------------------------ */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-4 gap-5">

            {/* -- Left: Question Panel ---------------------------------------- */}
            <div className="lg:col-span-3 flex flex-col gap-4">

              {/* -- Question progress bar (inside card) -- */}
              <div className="bg-white border border-slate-200 dark:border-slate-700 shadow-sm px-5 pt-4 pb-3">
                {/* Header row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="bg-[#1a237e] text-white text-xs font-extrabold px-2.5 py-1 uppercase tracking-wider rounded">
                      Q {current + 1} / {questions.length}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-200 uppercase tracking-wide hidden sm:inline">MCQ · Single Correct</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Mark for Review */}
                    <button onClick={() => toggleMark(current)}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 border rounded-lg transition ${
                        marked[current]
                          ? "bg-amber-50 border-amber-400 text-amber-700 shadow-sm"
                          : "bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-200 hover:border-amber-400 hover:text-amber-600"
                      }`}>
                      <svg className="w-3.5 h-3.5" fill={marked[current] ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                      </svg>
                      {marked[current] ? "Marked" : "Mark for Review"}
                    </button>
                    {/* Clear answer */}
                    {answers[current] && (
                      <button onClick={clearAnswer}
                        className="text-xs text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition">
                        Clear
                      </button>
                    )}
                  </div>
                </div>
                {/* Question progress bar */}
                <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#1a237e] rounded-full transition-all duration-500"
                    style={{ width: `${((current + 1) / questions.length) * 100}%` }}/>
                  {/* Tick marks every 10 questions */}
                  <div className="absolute inset-0 flex">
                    {Array.from({ length: Math.floor(questions.length / 10) }).map((_, i) => (
                      <div key={i} className="h-full border-r border-white/50" style={{ width: `${10 / questions.length * 100}%` }}/>
                    ))}
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-200 mt-1 text-right">
                  Question {current + 1} of {questions.length} · {Math.round(((current + 1) / questions.length) * 100)}% through paper
                </p>
              </div>

              {/* -- Question Text -- */}
              <div className="bg-white border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 dark:bg-slate-800 dark:bg-slate-800">
                  <p className="text-xs font-bold text-slate-500 dark:text-white uppercase tracking-widest">Question</p>
                </div>
                <div className="p-6">
                  <p className="text-slate-900 dark:text-white dark:text-white dark:text-white font-medium text-[15px] leading-relaxed">{q.question}</p>
                </div>
              </div>

              {/* -- Options -- */}
              <div className="bg-white border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 px-5 py-2.5">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-white uppercase tracking-widest">Select the most appropriate answer</p>
                </div>
                <div className="p-4 space-y-2.5">
                  {q.options.map((opt, i) => {
                    const sel = answers[current] === opt;
                    return (
                      <button key={i} onClick={() => selectAnswer(opt)}
                        className={`w-full flex items-start gap-4 px-4 py-4 border-2 text-sm text-left transition-all duration-150 rounded ${
                          sel
                            ? "border-[#1a237e] bg-[#e8eaf6] shadow-sm"
                            : "border-slate-200 dark:border-slate-700 bg-white hover:border-[#1a237e]/40 hover:bg-slate-50 dark:hover:bg-slate-700"
                        }`}>
                        <div className={`w-7 h-7 border-2 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 transition-all ${
                          sel ? "bg-[#1a237e] border-[#1a237e] text-white" : "border-slate-400 dark:border-slate-500 text-slate-500 dark:text-slate-200"
                        }`}>
                          {labels[i]}
                        </div>
                        <span className={`flex-1 leading-relaxed font-medium ${sel ? "text-[#1a237e]" : "text-slate-700 dark:text-white"}`}>{opt}</span>
                        {sel && (
                          <svg className="w-5 h-5 text-[#1a237e] shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* -- Navigation Buttons -- */}
              <div className="flex items-center justify-between">
                <button onClick={() => setCurrent((c) => c - 1)} disabled={current === 0}
                  className="flex items-center gap-2 px-5 py-2.5 border-2 border-[#1a237e] text-[#1a237e] text-sm font-semibold uppercase tracking-wide hover:bg-[#e8eaf6] transition rounded disabled:opacity-30 disabled:cursor-not-allowed">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
                  </svg>
                  Previous
                </button>

                {/* Jump to first unanswered */}
                <button
                  onClick={() => {
                    const first = answers.findIndex((a) => !a);
                    if (first !== -1) setCurrent(first);
                  }}
                  className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 border border-slate-300 dark:border-slate-600 px-3 py-2 rounded-lg hover:border-slate-400 transition">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  Next Unanswered
                </button>

                {current < questions.length - 1 ? (
                  <button onClick={() => setCurrent((c) => c + 1)}
                    className="flex items-center gap-2 px-6 py-2.5 bg-[#1a237e] hover:bg-[#283593] text-white text-sm font-semibold uppercase tracking-wide transition rounded">
                    Next
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
                    </svg>
                  </button>
                ) : (
                  <button onClick={() => { if (!doneRef.current) setShowConfirm(true); }}
                    className="flex items-center gap-2 px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold uppercase tracking-wide transition rounded shadow-lg">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Submit Paper
                  </button>
                )}
              </div>
            </div>

            {/* -- Right: Question Palette (desktop) --------------------------- */}
            <div className="hidden lg:flex flex-col gap-3">
              <div className="bg-white border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden sticky top-4">
                <div className="bg-[#1a237e] px-4 py-2.5 flex items-center justify-between">
                  <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">Question Palette</p>
                  <span className="text-[10px] text-blue-300">{answered}/{questions.length}</span>
                </div>

                {/* Legend */}
                <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-1.5">
                  {[
                    { cls: "bg-[#1a237e]",   label: "Current"         },
                    { cls: "bg-emerald-600",  label: "Answered"        },
                    { cls: "bg-amber-400",    label: "Marked"          },
                    { cls: "bg-violet-600",   label: "Ans + Marked"    },
                    { cls: "bg-white border border-slate-400", label: "Unanswered" },
                  ].map((l) => (
                    <div key={l.label} className="flex items-center gap-1.5">
                      <div className={`w-3.5 h-3.5 rounded-sm shrink-0 ${l.cls}`}/>
                      <span className="text-[10px] text-slate-600 dark:text-slate-200">{l.label}</span>
                    </div>
                  ))}
                </div>

                {/* Grid · Jump to Question */}
                <div className="p-3 grid grid-cols-5 gap-1.5 max-h-[280px] overflow-y-auto scrollbar-thin">
                  {questions.map((_, i) => (
                    <PaletteBtn key={i} idx={i} current={current}
                      answered={!!answers[i]} isMarked={marked[i]} onClick={jumpTo}/>
                  ))}
                </div>

                {/* Summary stats */}
                <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-3 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-200">Answered</span>
                    <span className="font-bold text-emerald-700">{answered}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-200">Unanswered</span>
                    <span className="font-bold text-red-600">{unanswered}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-200">Marked for Review</span>
                    <span className="font-bold text-amber-600">{markedCt}</span>
                  </div>
                  {/* Attempted progress bar */}
                  <div className="pt-1">
                    <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-200 mb-1">
                      <span>Progress</span>
                      <span>{donePct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${donePct}%` }}/>
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="p-3 border-t border-slate-100 dark:border-slate-700">
                  <button onClick={() => { if (!doneRef.current) setShowConfirm(true); }}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-widest transition rounded">
                    Submit Examination
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* -- Footer ---------------------------------------------------------- */}
        <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 px-6 py-2 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-300 shrink-0">
          <span>© 2026 WisdomQuantums Solution | Secure CBT Platform</span>
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"/>
            Exam in Progress
          </span>
        </div>
      </div>
    </>
  );
}

export default Quiz;
