import { useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/common/AdminLayout";
import { changeAdminPassword } from "../../services/adminService";
import { AuthContext } from "../../context/AuthContext";

export default function ChangePassword() {
  const navigate           = useNavigate();
  const { user }           = useContext(AuthContext);
  const [form, setForm]    = useState({ currentDob: "", newDob: "", confirmDob: "" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [focusField, setFocusField] = useState("");
  const [showCurrentHint, setShowCurrentHint] = useState(false);
  const [showFields, setShowFields] = useState({ currentDob: false, newDob: false, confirmDob: false });

  const toggleShow = (fieldName) =>
    setShowFields((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }));

  // Refs for hidden calendar pickers — one per field
  const calRefs = {
    currentDob: useRef(null),
    newDob:     useRef(null),
    confirmDob: useRef(null),
  };

  // Auto-format: strip non-digits → insert hyphens → YYYY-MM-DD
  const handleDobInput = (e) => {
    const digits    = e.target.value.replace(/\D/g, "").slice(0, 8);
    let formatted   = digits;
    if (digits.length > 4) formatted = digits.slice(0, 4) + "-" + digits.slice(4);
    if (digits.length > 6) formatted = digits.slice(0, 4) + "-" + digits.slice(4, 6) + "-" + digits.slice(6);
    setForm((p) => ({ ...p, [e.target.name]: formatted }));
    setError("");
  };

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError("");
  };

  const isValidDob = (val) =>
    /^\d{4}-\d{2}-\d{2}$/.test(val.trim()) && !isNaN(new Date(val.trim()).getTime());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.currentDob || !form.newDob || !form.confirmDob) {
      setError("All fields are required."); return;
    }
    if (!isValidDob(form.currentDob)) {
      setError("Current password must be a valid date in YYYY-MM-DD format."); return;
    }
    if (!isValidDob(form.newDob)) {
      setError("New password must be a valid date in YYYY-MM-DD format."); return;
    }
    if (!isValidDob(form.confirmDob)) {
      setError("Confirm password must be a valid date in YYYY-MM-DD format."); return;
    }
    if (form.newDob !== form.confirmDob) {
      setError("New password and confirmation do not match."); return;
    }
    if (form.newDob === form.currentDob) {
      setError("New password must be different from current password."); return;
    }

    setLoading(true);
    try {
      await changeAdminPassword({ currentDob: form.currentDob.trim(), newDob: form.newDob.trim() });
      setSuccess(true);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Input helper with show/hide toggle — editable input + optional date picker
  const DateField = ({ name, label, hint }) => (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 dark:text-slate-200">{label}</label>
        <button
          type="button"
          onClick={() => toggleShow(name)}
          className="flex items-center gap-1 text-[11px] text-blue-500 hover:text-blue-700 font-semibold transition-colors"
          aria-label={showFields[name] ? `Hide ${label}` : `Show ${label}`}
        >
          {showFields[name] ? (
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

      <div className={`flex items-center gap-3 border bg-white dark:bg-slate-700 px-4 rounded-xl transition-all shadow-sm ${
        focusField === name
          ? "border-blue-500 ring-2 ring-blue-100 dark:ring-blue-900"
          : "border-slate-300 dark:border-slate-600 dark:border-slate-600 hover:border-slate-400"
      }`}>
        <svg className={`w-4 h-4 shrink-0 transition-colors ${focusField === name ? "text-blue-500" : "text-slate-400 dark:text-slate-500 dark:text-slate-500"}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>

        {/* Editable input — type OR select from calendar */}
        <input
          type={showFields[name] ? "text" : "password"}
          name={name}
          value={form[name]}
          onChange={handleDobInput}
          onFocus={() => setFocusField(name)}
          onBlur={() => setFocusField("")}
          placeholder="YYYY-MM-DD"
          maxLength={10}
          required
          autoComplete="off"
          inputMode="numeric"
          className="flex-1 py-3 bg-transparent text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 outline-none font-mono tracking-wider"
        />

        {/* Eye toggle */}
        <button
          type="button"
          onClick={() => toggleShow(name)}
          tabIndex={-1}
          aria-label={showFields[name] ? "Hide" : "Show"}
          className="text-slate-400 dark:text-slate-500 hover:text-blue-500 transition-colors shrink-0"
        >
          {showFields[name] ? (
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

        {/* Calendar icon — opens the hidden date picker via ref */}
        <button
          type="button"
          onClick={() => calRefs[name]?.current?.showPicker?.()}
          tabIndex={-1}
          aria-label="Open calendar"
          className="text-slate-400 dark:text-slate-500 hover:text-blue-500 transition-colors shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>

        {/* Hidden date picker — only triggered via calendar icon */}
        <input
          ref={calRefs[name]}
          type="date"
          value={form[name]}
          onChange={(e) => { setForm((p) => ({ ...p, [name]: e.target.value })); setError(""); }}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      {hint && (
        <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-1 pl-1">
          {hint}
        </p>
      )}
    </div>
  );

  return (
    <AdminLayout>
      <div className="max-w-lg mx-auto">

        {/* Page header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:text-slate-200 mb-4 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Change Password</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-1">
            Your login password is your <strong>Date of Birth</strong>. Update it below.
          </p>
        </div>

        {/* Success state */}
        {success ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 dark:border-slate-700 shadow-sm p-8 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 dark:text-white mb-1">Password Updated!</h2>
            <p className="text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm mb-6">
              Your login password (DOB) has been changed successfully. Use the new date next time you log in.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setSuccess(false); setForm({ currentDob: "", newDob: "", confirmDob: "" }); }}
                className="px-5 py-2.5 border border-slate-300 dark:border-slate-600 dark:border-slate-600 text-slate-600 dark:text-slate-300 dark:text-slate-300 text-sm font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition">
                Change Again
              </button>
              <button onClick={() => navigate("/admin/dashboard")}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition">
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 dark:border-slate-700 shadow-sm overflow-hidden">

            {/* Admin info strip */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {(user?.name || user?.username || "A")[0].toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{user?.name || user?.username}</p>
                <p className="text-slate-400 dark:text-slate-500 text-xs">Administrator · Changing login password</p>
              </div>
              <div className="ml-auto">
                <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border border-blue-500/30">
                  Admin
                </span>
              </div>
            </div>

            {/* Info box */}
            <div className="px-6 pt-5">
              <div
                className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5 cursor-pointer"
                onClick={() => setShowCurrentHint((v) => !v)}
              >
                <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-amber-800 text-xs font-semibold">
                    How does password work? {showCurrentHint ? "▲" : "▼"}
                  </p>
                  {showCurrentHint && (
                    <p className="text-amber-700 text-xs mt-1 leading-relaxed">
                      This system uses your <strong>Date of Birth</strong> as your login password.
                      Enter your current DOB to verify identity, then set a new DOB as your new password.
                      You will use this new date to log in next time.
                    </p>
                  )}
                </div>
              </div>
            </div>

              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              {error && (
                <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3">
                  <svg className="w-4 h-4 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                </div>
              )}

              <DateField
                name="currentDob"
                label="Current Password (Current DOB)"
                hint="Type digits — hyphens auto-insert (e.g. 20000115 → 2000-01-15) or tap 📅"
              />

              {/* Divider */}
              <div className="flex items-center gap-3 py-1">
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">New Password</span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              <DateField
                name="newDob"
                label="New Password (New DOB)"
                hint="Type digits — hyphens auto-insert or tap 📅 to pick a date"
              />

              <DateField
                name="confirmDob"
                label="Confirm New Password"
                hint="Re-enter the new date to confirm"
              />

              {/* Match indicator */}
              {form.newDob && form.confirmDob && (
                <div className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-lg ${
                  form.newDob === form.confirmDob
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}>
                  {form.newDob === form.confirmDob ? (
                    <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg> Passwords match</>
                  ) : (
                    <><svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                    </svg> Passwords do not match</>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="flex-1 py-3 border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || (form.newDob && form.confirmDob && form.newDob !== form.confirmDob)}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm shadow-blue-200"
                >
                  {loading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Updating…
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
