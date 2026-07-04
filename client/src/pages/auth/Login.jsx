import { useState, useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, forgotPassword } from "../../services/authService";
import { AuthContext } from "../../context/AuthContext";

/* ══ Forgot Password Modal ════════════════════════════════════════════════════ */
function ForgotPasswordModal({ onClose }) {
  const [form,    setForm]    = useState({ name: "", email: "", mobile: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [focusField, setFocusField] = useState("");

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name   = form.name.trim();
    const email  = form.email.trim();
    const mobile = form.mobile.trim();

    if (!name || !email || !mobile) {
      setError("All fields are required.");
      return;
    }
    if (name.length < 2 || name.length > 100) {
      setError("Please enter a valid full name.");
      return;
    }
    // Basic email regex check on the client
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(mobile)) {
      setError("Mobile number must be exactly 10 digits (numbers only).");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const data = await forgotPassword({ name, email, mobile });
      setSuccess(data.message);
    } catch (err) {
      setError(err?.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Input field config
  const fields = [
    {
      name: "name", label: "Full Name", type: "text",
      placeholder: "As registered in the system",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      name: "email", label: "Registered Email", type: "email",
      placeholder: "your@email.com",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: "mobile", label: "Mobile Number", type: "tel",
      placeholder: "10-digit mobile number",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white w-full max-w-md shadow-2xl overflow-hidden"
        style={{ animation: "modalSlide 0.3s cubic-bezier(.16,1,.3,1) both" }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-indigo-300 text-[10px] font-bold uppercase tracking-widest mb-1">
                Account Recovery
              </p>
              <h2 className="text-white text-lg font-extrabold">Forgot Password?</h2>
              <p className="text-indigo-200/70 text-xs mt-1 leading-relaxed">
                Fill in your registered details and we'll send your login credentials to your email.
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition text-2xl leading-none mt-0.5 shrink-0"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6">

          {/* Success state */}
          {success ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-slate-800 font-bold text-base mb-1">Email Sent!</p>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">{success}</p>
              <p className="text-slate-400 text-xs mb-6">
                Check your inbox (and spam/junk folder). Your username and date of birth will be in the email.
              </p>
              <button
                onClick={onClose}
                className="w-full py-3 bg-indigo-900 hover:bg-indigo-800 text-white font-bold text-sm uppercase tracking-wide transition rounded-xl"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  <svg className="w-4 h-4 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Fields */}
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    {f.label}
                  </label>
                  <div className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-0 transition-all duration-200 shadow-sm ${
                    focusField === f.name
                      ? "border-indigo-400 shadow-indigo-100 shadow-md ring-1 ring-indigo-300/40"
                      : "border-slate-200 hover:border-slate-300"
                  }`}>
                    <span className={`shrink-0 transition-colors ${focusField === f.name ? "text-indigo-500" : "text-slate-300"}`}>
                      {f.icon}
                    </span>
                    <input
                      type={f.type}
                      name={f.name}
                      value={form[f.name]}
                      onChange={handleChange}
                      onFocus={() => setFocusField(f.name)}
                      onBlur={() => setFocusField("")}
                      placeholder={f.placeholder}
                      required
                      className="flex-1 py-3 bg-transparent text-sm text-slate-800 placeholder-slate-300 outline-none"
                    />
                  </div>
                </div>
              ))}

              {/* Info note */}
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-amber-700 text-xs leading-relaxed">
                  All three fields must exactly match what is registered in the system. Your login credentials (username + date of birth) will be sent to the registered email.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border-2 border-slate-200 text-slate-500 text-sm font-semibold rounded-xl hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending…
                    </>
                  ) : (
                    <>
                      Send Credentials
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                          d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══ Login Page ═══════════════════════════════════════════════════════════════ */
function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData]   = useState({ username: "", dob: "" });
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [mounted, setMounted]     = useState(false);
  const [focusField, setFocusField] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [showDob, setShowDob]     = useState(false);
  const inputRef   = useRef(null);
  const calendarRef = useRef(null); // hidden date input for calendar picker

  const handleChange = (e) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  // Auto-format DOB: strip non-digits, insert hyphens → YYYY-MM-DD
  const handleDobInput = (e) => {
    const raw    = e.target.value;
    const digits = raw.replace(/\D/g, "").slice(0, 8); // max 8 digits
    let formatted = digits;
    if (digits.length > 4)  formatted = digits.slice(0, 4) + "-" + digits.slice(4);
    if (digits.length > 6)  formatted = digits.slice(0, 4) + "-" + digits.slice(4, 6) + "-" + digits.slice(6);
    setFormData((p) => ({ ...p, dob: formatted }));
    if (error) setError("");
  };

  useEffect(() => {
    const t = setTimeout(() => { setMounted(true); }, 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (mounted) inputRef.current?.focus();
  }, [mounted]);

  const validateForm = () => {
    const username = formData.username.trim();
    const dob      = formData.dob.trim();

    if (!username || !dob) {
      setError("Username and date of birth are required.");
      return false;
    }
    if (username.length < 3 || username.length > 50) {
      setError("Username must be between 3 and 50 characters.");
      return false;
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      setError("Username may only contain letters, numbers, dots, hyphens and underscores.");
      return false;
    }
    // Must be YYYY-MM-DD — exactly what the server expects
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || isNaN(new Date(dob).getTime())) {
      setError("Enter date of birth in YYYY-MM-DD format (e.g. 2000-01-15).");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    try {
      const data = await loginUser({
        username: formData.username.trim(),
        dob:      formData.dob.trim(),
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      login(data.user);
      if (data.user.role === "admin") navigate("/admin/dashboard");
      else navigate("/student/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(24px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity:0; }
          to   { opacity:1; }
        }
        @keyframes subtleDrift {
          0%,100% { transform: translate(0,0) rotate(0deg); }
          33%      { transform: translate(6px,-8px) rotate(1deg); }
          66%      { transform: translate(-4px,5px) rotate(-0.5deg); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes modalSlide {
          from { opacity:0; transform:translateY(20px) scale(0.97); }
          to   { opacity:1; transform:translateY(0)    scale(1);    }
        }
        .fade-up   { animation: fadeUp 0.65s cubic-bezier(.16,1,.3,1) both; }
        .fade-in   { animation: fadeIn 0.5s ease both; }
        .d1 { animation-delay:.05s }
        .d2 { animation-delay:.15s }
        .d3 { animation-delay:.25s }
        .d4 { animation-delay:.35s }
        .d5 { animation-delay:.45s }
        .drift { animation: subtleDrift 9s ease-in-out infinite; }
        .shimmer-btn {
          background: linear-gradient(90deg, #1e1b4b 0%, #3730a3 40%, #6d28d9 60%, #1e1b4b 100%);
          background-size: 200% auto;
        }
        .shimmer-btn:hover { animation: shimmer 1.6s linear infinite; }
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0.4;
          cursor: pointer;
        }
      `}</style>

      {/* Forgot Password Modal */}
      {showForgot && <ForgotPasswordModal onClose={() => setShowForgot(false)} />}

      {/* ── Full page ── */}
      <div className="min-h-screen flex bg-[#f8f7ff]">

        {/* ══ LEFT — decorative panel ══ */}
        <div className="hidden lg:flex w-[46%] relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 flex-col justify-between p-14">

          {/* Soft circle blobs */}
          <div className="drift absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-violet-500/15 blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-indigo-400/10 blur-2xl pointer-events-none" />

          {/* Subtle grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)`,
              backgroundSize: "48px 48px",
            }}
          />

          {/* Top: brand */}
          <div className={`relative z-10 ${mounted ? "fade-in d1" : "opacity-0"}`}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center backdrop-blur">
                <img src="/logo.png" alt="logo" className="w-8 h-8 object-contain" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">WisdomQuantums</p>
                <p className="text-indigo-300/70 text-xs">Solution Pvt. Ltd.</p>
              </div>
            </div>
          </div>

          {/* Center: headline */}
          <div className={`relative z-10 ${mounted ? "fade-up d2" : "opacity-0"}`}>
            <p className="text-indigo-300 text-xs font-semibold uppercase tracking-widest mb-4">
              Online Examination Platform
            </p>
            <h1 className="text-[2.6rem] font-extrabold text-white leading-[1.15] mb-5">
              Empower Your<br />
              <span className="text-indigo-300">Academic</span><br />
              Journey
            </h1>
            <p className="text-indigo-200/60 text-sm leading-relaxed max-w-xs">
              A smart, secure platform to conduct exams, track performance,
              and celebrate progress — all in one place.
            </p>

            {/* 3 feature pills */}
            <div className="flex flex-col gap-3 mt-8">
              {[
                { icon: "⚡", title: "Instant Results",     sub: "Get scores the moment you submit" },
                { icon: "🔒", title: "Secure & Reliable",   sub: "JWT auth & encrypted sessions"    },
                { icon: "📊", title: "Progress Tracking",   sub: "Visual history of all your exams" },
              ].map((f) => (
                <div key={f.title} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-base shrink-0">
                    {f.icon}
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{f.title}</p>
                    <p className="text-indigo-300/50 text-[11px]">{f.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: stats */}
          <div className={`relative z-10 flex gap-5 ${mounted ? "fade-up d3" : "opacity-0"}`}>
            {[
              { v: "500+",  l: "Students"  },
              { v: "1k+",   l: "Questions" },
              { v: "99%",   l: "Uptime"    },
            ].map((s) => (
              <div key={s.l}>
                <p className="text-2xl font-extrabold text-white">{s.v}</p>
                <p className="text-indigo-300/60 text-xs mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ══ RIGHT — login form ══ */}
        <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#f8f7ff]">
          <div className="w-full max-w-[400px]">

            {/* Mobile logo */}
            <div className={`flex lg:hidden items-center justify-center gap-3 mb-10 ${mounted ? "fade-in d1" : "opacity-0"}`}>
              <img src="/logo.png" alt="logo" className="w-9 h-9 object-contain" />
              <p className="text-indigo-900 font-bold text-base">WisdomQuantums</p>
            </div>

            {/* Greeting */}
            <div className={`mb-8 ${mounted ? "fade-up d1" : "opacity-0"}`}>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">Student Login Portal</p>
              <h2 className="text-3xl font-extrabold text-slate-900">Sign in</h2>
              <p className="text-slate-600 text-sm mt-1.5">Enter your credentials to continue</p>
            </div>

            {/* Error */}
            {error && (
              <div className={`mb-5 flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 ${mounted ? "fade-up" : ""}`}>
                <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div className={mounted ? "fade-up d2" : "opacity-0"}>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Username
                </label>
                <div className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-0 transition-all duration-200 shadow-sm ${
                  focusField === "username"
                    ? "border-indigo-400 shadow-indigo-100 shadow-md ring-1 ring-indigo-300/40"
                    : "border-slate-300 hover:border-slate-400"
                }`}>
                  <svg className={`w-4 h-4 shrink-0 transition-colors ${focusField === "username" ? "text-indigo-500" : "text-slate-400"}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <input
                    ref={inputRef}
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    onFocus={() => setFocusField("username")}
                    onBlur={() => setFocusField("")}
                    placeholder="e.g. john_doe"
                    autoComplete="username"
                    required
                    className="flex-1 py-3.5 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none"
                  />
                  {formData.username && (
                    <button type="button" onClick={() => setFormData((p) => ({ ...p, username: "" }))}
                      className="text-slate-400 hover:text-slate-600 transition">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Date of Birth (Password) */}
              <div className={mounted ? "fade-up d3" : "opacity-0"}>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Date of Birth (Password)
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowDob((v) => !v)}
                    className="flex items-center gap-1 text-[11px] text-indigo-500 hover:text-indigo-700 font-semibold transition-colors"
                  >
                    {showDob ? (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                        Hide
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Show
                      </>
                    )}
                  </button>
                </div>

                <div className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-0 transition-all duration-200 shadow-sm ${
                  focusField === "dob"
                    ? "border-indigo-400 shadow-indigo-100 shadow-md ring-1 ring-indigo-300/40"
                    : "border-slate-300 hover:border-slate-400"
                }`}>
                  {/* Lock icon */}
                  <svg className={`w-4 h-4 shrink-0 transition-colors ${focusField === "dob" ? "text-indigo-500" : "text-slate-400"}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>

                  {/* Editable input — auto-hyphen on typing, password (dots) or text */}
                  <input
                    type={showDob ? "text" : "password"}
                    name="dob"
                    value={formData.dob}
                    onChange={handleDobInput}
                    onFocus={() => setFocusField("dob")}
                    onBlur={() => setFocusField("")}
                    placeholder="YYYY-MM-DD"
                    maxLength={10}
                    required
                    autoComplete="off"
                    inputMode="numeric"
                    className="flex-1 py-3.5 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none font-mono tracking-wider"
                  />

                  {/* Eye toggle */}
                  <button
                    type="button"
                    onClick={() => setShowDob((v) => !v)}
                    className="text-slate-400 hover:text-indigo-500 transition-colors shrink-0"
                    tabIndex={-1}
                    aria-label={showDob ? "Hide" : "Show"}
                  >
                    {showDob ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>

                  {/* Calendar icon — opens hidden date picker */}
                  <button
                    type="button"
                    onClick={() => calendarRef.current?.showPicker?.()}
                    className="text-slate-400 hover:text-indigo-500 transition-colors shrink-0"
                    tabIndex={-1}
                    aria-label="Open calendar"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </button>

                  {/* Hidden date input — only for calendar picker, syncs to formData.dob */}
                  <input
                    ref={calendarRef}
                    type="date"
                    value={formData.dob}
                    onChange={(e) => {
                      setFormData((p) => ({ ...p, dob: e.target.value }));
                      if (error) setError("");
                    }}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                </div>

                <p className="text-slate-500 text-[11px] mt-1.5 pl-1">
                  Type digits — hyphens auto-insert (e.g. 20000115 → 2000-01-15) or tap 📅 to pick
                </p>
              </div>

              {/* Submit */}
              <div className={mounted ? "fade-up d4" : "opacity-0"}>
                <button
                  type="submit"
                  disabled={loading}
                  className="shimmer-btn w-full py-3.5 rounded-2xl text-white text-sm font-bold tracking-wide transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] mt-1"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2.5">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Signing in…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Sign In
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </span>
                  )}
                </button>
              </div>
            </form>

            {/* Forgot Password link */}
            <div className={`text-center mt-4 ${mounted ? "fade-up d4" : "opacity-0"}`}>
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-sm text-indigo-600 hover:text-indigo-800 font-semibold transition-colors underline underline-offset-2 decoration-indigo-400 hover:decoration-indigo-600"
              >
                Forgot your credentials?
              </button>
            </div>

            {/* Divider */}
            <div className={`flex items-center gap-3 my-7 ${mounted ? "fade-up d4" : "opacity-0"}`}>
              <div className="flex-1 h-px bg-slate-300" />
              <span className="text-slate-500 text-xs font-semibold">secure access</span>
              <div className="flex-1 h-px bg-slate-300" />
            </div>

            {/* Trust row */}
            <div className={`flex items-center justify-center gap-6 ${mounted ? "fade-up d5" : "opacity-0"}`}>
              {[
                { icon: "🔐", label: "JWT Secured"  },
                { icon: "🛡️", label: "Encrypted"    },
                { icon: "☁️", label: "Cloud Hosted" },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-1">
                  <span className="text-lg">{b.icon}</span>
                  <span className="text-slate-600 text-[11px] font-semibold">{b.label}</span>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className={`flex items-center justify-center gap-1.5 mt-10 ${mounted ? "fade-up d5" : "opacity-0"}`}>
              <img src="/logo.png" alt="" className="w-3.5 h-3.5 object-contain opacity-50" />
              <p className="text-slate-500 text-[11px] font-medium">© 2026 WisdomQuantums Solution</p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default Login;