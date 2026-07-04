import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getStudentProfile, updateStudentProfile } from "../../services/studentService";
import { AuthContext } from "../../context/AuthContext";
import StudentLayout from "../../components/common/StudentLayout";

function formatLastLogin(dateStr) {
  if (!dateStr) return "Never recorded";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

/* ── Photo Uploader ─────────────────────────────────────────────────────── */
function PhotoUploader({ currentPhoto, initials, onPhotoChange }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [preview,  setPreview]  = useState(currentPhoto || "");
  const [imgError, setImgError] = useState("");

  useEffect(() => { setPreview(currentPhoto || ""); }, [currentPhoto]);

  const processFile = (file) => {
    setImgError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) { setImgError("Only image files allowed."); return; }
    if (file.size > 2 * 1024 * 1024)    { setImgError("Image must be under 2 MB."); return; }
    const reader = new FileReader();
    reader.onload = (e) => { setPreview(e.target.result); onPhotoChange(e.target.result); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Avatar with hover overlay */}
      <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
        <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-indigo-100 dark:border-indigo-900 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
          {preview
            ? <img src={preview} alt="Profile" className="w-full h-full object-cover" />
            : <span className="text-white text-3xl font-extrabold select-none">{initials}</span>}
        </div>
        <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-white text-[10px] font-semibold">Change</span>
        </div>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); }}
        onClick={() => fileRef.current?.click()}
        className={`w-full border-2 border-dashed rounded-xl px-3 py-2.5 text-center cursor-pointer transition-all ${
          dragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20"
            : "border-slate-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-700"
        }`}
      >
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Click or drag photo</p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">JPG, PNG, WEBP · Max 2 MB</p>
      </div>

      {imgError && <p className="text-red-500 dark:text-red-400 text-xs">{imgError}</p>}

      {preview && (
        <button type="button" onClick={() => { setPreview(""); onPhotoChange(""); }}
          className="text-xs text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 font-medium transition flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Remove Photo
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => processFile(e.target.files[0])} />
    </div>
  );
}

/* ── Info Row ────────────────────────────────────────────────────────────── */
function InfoRow({ label, value, icon }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-lg w-6 shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mb-0.5">
          {label}
        </p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 break-words">
          {value || <span className="text-slate-400 dark:text-slate-500 italic font-normal">Not set</span>}
        </p>
      </div>
    </div>
  );
}

/* ── Input Field (edit mode) ─────────────────────────────────────────────── */
function Field({ label, icon, name, value, onChange, type = "text", placeholder, required }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
        {icon} {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type} name={name} value={value} onChange={onChange}
        placeholder={placeholder} required={required}
        className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none
                   focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition
                   bg-slate-50 dark:bg-slate-700
                   text-slate-800 dark:text-slate-100
                   placeholder-slate-400 dark:placeholder-slate-500
                   focus:bg-white dark:focus:bg-slate-600"
      />
    </div>
  );
}

/* ── Photo Lightbox ──────────────────────────────────────────────────────── */
function PhotoLightbox({ src, name, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      {/* Stop click inside from closing */}
      <div
        className="relative max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 w-8 h-8 rounded-full bg-white dark:bg-slate-700 shadow-lg flex items-center justify-center text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Image */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-600">
          <img
            src={src}
            alt={name || "Profile"}
            className="w-full h-full object-cover"
            style={{ maxHeight: "80vh" }}
          />
        </div>

        {/* Name below */}
        {name && (
          <p className="text-center text-white font-semibold text-sm mt-3 drop-shadow">
            {name}
          </p>
        )}
      </div>
    </div>
  );
}

/* ══ Main Profile Page ═══════════════════════════════════════════════════════ */
function Profile() {
  const navigate        = useNavigate();
  const { user, login } = useContext(AuthContext);

  const emptyForm = { name: "", email: "", mobile: "", address: "", college: "", course: "", branch: "", profilePhoto: "" };
  const [form,      setForm]      = useState(emptyForm);
  const [origForm,  setOrigForm]  = useState(emptyForm);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [editMode,  setEditMode]  = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [lastLogin, setLastLogin] = useState(null);
  const [lightbox,  setLightbox]  = useState(false);

  useEffect(() => {
    getStudentProfile()
      .then((data) => {
        const filled = {
          name:         data.name         || "",
          email:        data.email        || "",
          mobile:       data.mobile       || "",
          address:      data.address      || "",
          college:      data.college      || "",
          course:       data.course       || "",
          branch:       data.branch       || "",
          profilePhoto: data.profilePhoto || "",
        };
        setForm(filled);
        setOrigForm(filled);
        setLastLogin(data.lastLogin || user?.lastLogin || null);
      })
      .catch(() => setMessage({ text: "Failed to load profile.", type: "error" }))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setMessage({ text: "", type: "" });
  };

  const handleCancel = () => {
    setForm(origForm);
    setEditMode(false);
    setMessage({ text: "", type: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.mobile && !/^\d{10}$/.test(form.mobile.trim())) {
      setMessage({ text: "Mobile number must be exactly 10 digits.", type: "error" }); return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMessage({ text: "Please enter a valid email address.", type: "error" }); return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const updated = await updateStudentProfile(form);
      const newForm = { ...form, profilePhoto: updated.profilePhoto ?? form.profilePhoto };
      setForm(newForm);
      setOrigForm(newForm);
      login({ ...user, ...newForm });
      setMessage({ text: "Profile updated successfully!", type: "success" });
      setEditMode(false);
    } catch (err) {
      setMessage({ text: err?.response?.data?.message || "Failed to update. Please try again.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const initials = form.name
    ? form.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : (user?.username?.[0] || "S").toUpperCase();

  return (
    <StudentLayout>

      {/* ── Photo Lightbox ── */}
      {lightbox && form.profilePhoto && (
        <PhotoLightbox
          src={form.profilePhoto}
          name={form.name || user?.username}
          onClose={() => setLightbox(false)}
        />
      )}

      {/* ── Page Header ────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-sm mt-0.5 text-slate-600 dark:text-slate-400">
            {editMode ? "Make your changes and save" : "Your account information"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!editMode ? (
            <button
              onClick={() => { setEditMode(true); setMessage({ text: "", type: "" }); }}
              className="flex items-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-xl transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Profile
            </button>
          ) : (
            <button onClick={handleCancel}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-xl transition">
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* ── Alert Banner ───────────────────────────────────────────────────── */}
      {message.text && (
        <div className={`mb-5 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium border ${
          message.type === "success"
            ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700"
            : "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-700"
        }`}>
          <span className="text-lg">{message.type === "success" ? "✅" : "❌"}</span>
          {message.text}
        </div>
      )}

      {/* ── Loading ────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex items-center justify-center h-64 flex-col gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400 dark:text-slate-500">Loading profile…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* ══ LEFT COLUMN ══════════════════════════════════════════════ */}
            <div className="space-y-4">

              {/* Avatar card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 text-center">
                {editMode ? (
                  <PhotoUploader
                    currentPhoto={form.profilePhoto}
                    initials={initials}
                    onPhotoChange={(b64) => {
                      setForm((p) => ({ ...p, profilePhoto: b64 }));
                      setMessage({ text: "", type: "" });
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className={`w-24 h-24 rounded-2xl overflow-hidden border-4 border-indigo-100 dark:border-indigo-900 shadow-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ${form.profilePhoto ? "cursor-zoom-in" : ""}`}
                      onClick={() => form.profilePhoto && setLightbox(true)}
                      title={form.profilePhoto ? "Click to view" : ""}
                    >
                      {form.profilePhoto
                        ? <img src={form.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                        : <span className="text-white text-2xl font-extrabold select-none">{initials}</span>}
                    </div>
                    <div>
                      <p className="font-bold text-lg leading-tight text-slate-800 dark:text-white">
                        {form.name || user?.username}
                      </p>
                      <p className="text-xs mt-0.5 text-slate-500 dark:text-slate-400">
                        @{user?.username}
                      </p>
                    </div>
                    <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold px-3 py-1 rounded-full">
                      Student
                    </span>
                    {(form.course || form.branch || form.college) && (
                      <p className="text-xs text-center leading-relaxed text-slate-500 dark:text-slate-400">
                        {form.course && <span className="font-semibold">{form.course}</span>}
                        {form.course && form.branch && " · "}
                        {form.branch && <span>{form.branch}</span>}
                        {form.college && <><br /><span>{form.college}</span></>}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Last Login */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
                <p className="text-xs font-bold uppercase tracking-wider mb-3 text-slate-600 dark:text-slate-400">
                  Last Login
                </p>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-indigo-500 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-snug text-slate-700 dark:text-slate-200">
                      {formatLastLogin(lastLogin)}
                    </p>
                    <p className="text-[10px] mt-0.5 text-slate-500 dark:text-slate-400">Previous session</p>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider mb-2 text-slate-600 dark:text-slate-400">
                  Quick Links
                </p>
                {[
                  { label: "Dashboard",      path: "/student/dashboard",       icon: "🏠" },
                  { label: "Exam History",   path: "/student/history",         icon: "📋" },
                  { label: "Certificate",    path: "/student/certificate",     icon: "🎓" },
                  { label: "Score Analyzer", path: "/student/score-analyzer",  icon: "📊" },
                ].map((l) => (
                  <button key={l.path} type="button" onClick={() => navigate(l.path)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left text-sm
                               text-slate-700 dark:text-slate-300
                               hover:bg-slate-50 dark:hover:bg-slate-700
                               hover:text-indigo-600 dark:hover:text-indigo-400">
                    <span>{l.icon}</span>{l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ══ RIGHT COLUMN ═════════════════════════════════════════════ */}
            <div className="lg:col-span-2 space-y-4">

              {/* Personal Information */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Personal Information</h2>
                  {editMode && <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400">Editing…</span>}
                </div>

                {editMode ? (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field name="name"   label="Full Name"     icon="👤" value={form.name}   onChange={handleChange} placeholder="Your full name"       required />
                    <Field name="mobile" label="Mobile Number" icon="📱" value={form.mobile} onChange={handleChange} placeholder="10-digit number" />
                    <div className="md:col-span-2">
                      <Field name="email" label="Email Address" icon="✉️" value={form.email} onChange={handleChange} placeholder="student@example.com" type="email" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-600 dark:text-slate-400">
                        📍 Address
                      </label>
                      <textarea name="address" value={form.address} onChange={handleChange}
                        placeholder="Your home / college address" rows={3}
                        className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none resize-none
                                   focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition
                                   bg-slate-50 dark:bg-slate-700
                                   text-slate-800 dark:text-slate-100
                                   placeholder-slate-400 dark:placeholder-slate-500
                                   focus:bg-white dark:focus:bg-slate-600" />
                    </div>
                  </div>
                ) : (
                  <div className="px-6 py-2">
                    <InfoRow label="Full Name"     value={form.name}    icon="👤" />
                    <InfoRow label="Email Address" value={form.email}   icon="✉️" />
                    <InfoRow label="Mobile Number" value={form.mobile}  icon="📱" />
                    <InfoRow label="Address"       value={form.address} icon="📍" />
                  </div>
                )}
              </div>

              {/* Academic Information */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Academic Information</h2>
                  {editMode && <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400">Editing…</span>}
                </div>

                {editMode ? (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <Field name="college" label="College / Institution" icon="🏛️" value={form.college} onChange={handleChange} placeholder="Your college name" />
                    </div>
                    <Field name="course" label="Course / Program" icon="📚" value={form.course} onChange={handleChange} placeholder="e.g. B.Tech, BCA" />
                    <Field name="branch" label="Branch / Stream"  icon="🌿" value={form.branch} onChange={handleChange} placeholder="e.g. CSE, IT, ECE" />
                  </div>
                ) : (
                  <div className="px-6 py-2">
                    <InfoRow label="College / Institution" value={form.college} icon="🏛️" />
                    <InfoRow label="Course / Program"      value={form.course}  icon="📚" />
                    <InfoRow label="Branch / Stream"       value={form.branch}  icon="🌿" />
                  </div>
                )}
              </div>

              {/* Account — always read-only */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                  <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Account</h2>
                </div>
                <div className="px-6 py-2">
                  <InfoRow label="Username" value={`@${user?.username}`} icon="🆔" />
                  <div className="flex items-start gap-3 py-3">
                    <span className="text-lg w-6 shrink-0 mt-0.5">🔒</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-semibold mb-0.5 text-slate-500 dark:text-slate-400">
                        Password
                      </p>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-mono tracking-widest text-slate-500 dark:text-slate-400">
                          ••••••••••
                        </p>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full
                                         bg-slate-100 dark:bg-slate-700
                                         text-slate-600 dark:text-slate-300">
                          Managed by admin
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save / Discard — edit mode only */}
              {editMode && (
                <div className="flex items-center justify-end gap-3">
                  <button type="button" onClick={handleCancel}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold transition
                               border border-slate-300 dark:border-slate-600
                               text-slate-600 dark:text-slate-300
                               hover:bg-slate-50 dark:hover:bg-slate-700">
                    Discard
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex items-center gap-2 px-7 py-2.5 rounded-xl text-sm font-bold transition disabled:opacity-50
                               bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
                    {saving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving…
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      )}
    </StudentLayout>
  );
}

export default Profile;
