import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/common/AdminLayout";
import { getAdminProfile, updateAdminProfile } from "../../services/adminService";
import { AuthContext } from "../../context/AuthContext";

function formatLastLogin(dateStr) {
  if (!dateStr) return "Never recorded";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });
}

/* ── Inline Photo Uploader ─────────────────────────────────────────────────── */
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
      <div className="relative group cursor-pointer" onClick={() => fileRef.current?.click()}>
        <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-blue-100 dark:border-blue-900 shadow-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
          {preview ? <img src={preview} alt="Admin" className="w-full h-full object-cover" />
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
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); }}
        onClick={() => fileRef.current?.click()}
        className={`w-full border-2 border-dashed rounded-xl px-3 py-2.5 text-center cursor-pointer transition-all ${
          dragging ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                   : "border-slate-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-700"
        }`}
      >
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Click or drag photo</p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">JPG, PNG, WEBP · Max 2 MB</p>
      </div>
      {imgError && <p className="text-red-500 text-xs">{imgError}</p>}
      {preview && (
        <button type="button" onClick={() => { setPreview(""); onPhotoChange(""); }}
          className="text-xs text-red-500 hover:text-red-700 font-medium transition flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Remove Photo
        </button>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => processFile(e.target.files[0])} />
    </div>
  );
}

/* ── Info Row ──────────────────────────────────────────────────────────────── */
function InfoRow({ label, value, icon }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-lg w-6 shrink-0 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-0.5">{label}</p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100 break-words">
          {value || <span className="text-slate-400 dark:text-slate-500 italic font-normal">Not set</span>}
        </p>
      </div>
    </div>
  );
}

/* ══ AdminProfile Page ═══════════════════════════════════════════════════════ */
export default function AdminProfile() {
  const navigate        = useNavigate();
  const { user, login } = useContext(AuthContext);

  const emptyForm = { name: "", email: "", mobile: "", address: "", profilePhoto: "" };
  const [form,      setForm]      = useState(emptyForm);
  const [origForm,  setOrigForm]  = useState(emptyForm);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [editMode,  setEditMode]  = useState(false);
  const [message,   setMessage]   = useState({ text: "", type: "" });
  const [lastLogin, setLastLogin] = useState(null);

  useEffect(() => {
    getAdminProfile()
      .then((data) => {
        const filled = {
          name:         data.name         || "",
          email:        data.email        || "",
          mobile:       data.mobile       || "",
          address:      data.address      || "",
          profilePhoto: data.profilePhoto || "",
        };
        setForm(filled);
        setOrigForm(filled);
        setLastLogin(data.lastLogin || user?.lastLogin || null);
      })
      .catch(() => setMessage({ text: "Failed to load profile.", type: "error" }))
      .finally(() => setLoading(false));
  }, []);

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
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const updated = await updateAdminProfile(form);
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
    : (user?.username?.[0] || "A").toUpperCase();

  return (
    <AdminLayout>
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Profile</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            {editMode ? "Make your changes and save" : "Your account information"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!editMode && (
            <button onClick={() => navigate("/admin/change-password")}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-xl transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Change Password
            </button>
          )}
          {!editMode ? (
            <button onClick={() => { setEditMode(true); setMessage({ text: "", type: "" }); }}
              className="flex items-center gap-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-xl transition shadow-sm shadow-blue-200">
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

      {/* ── Alert ── */}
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

      {loading ? (
        <div className="flex items-center justify-center h-64 flex-col gap-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 dark:text-slate-500 text-sm">Loading profile…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* ── LEFT COLUMN — Avatar + meta ── */}
            <div className="space-y-4">

              {/* Avatar card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 text-center">
                {editMode ? (
                  <PhotoUploader currentPhoto={form.profilePhoto} initials={initials}
                    onPhotoChange={(b64) => { setForm((p) => ({ ...p, profilePhoto: b64 })); setMessage({ text: "", type: "" }); }} />
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-blue-100 dark:border-blue-900 shadow-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center">
                      {form.profilePhoto
                        ? <img src={form.profilePhoto} alt="Admin" className="w-full h-full object-cover" />
                        : <span className="text-white text-2xl font-extrabold select-none">{initials}</span>}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white text-lg leading-tight">{form.name || user?.username}</p>
                      <p className="text-slate-400 dark:text-slate-400 text-xs mt-0.5">@{user?.username}</p>
                    </div>
                    <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold px-3 py-1 rounded-full">
                      Administrator
                    </span>
                  </div>
                )}
              </div>

              {/* Last Login */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Last Login</p>
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-snug">{formatLastLogin(lastLogin)}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Previous session</p>
                  </div>
                </div>
              </div>

              {/* Quick links */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 space-y-1">
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Quick Links</p>
                {[
                  { label: "Change Password", path: "/admin/change-password", icon: "🔒" },
                  { label: "Settings",        path: "/admin/settings",        icon: "⚙️" },
                  { label: "Dashboard",       path: "/admin/dashboard",       icon: "🏠" },
                ].map((l) => (
                  <button key={l.path} type="button" onClick={() => navigate(l.path)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl transition text-left">
                    <span>{l.icon}</span>{l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── RIGHT COLUMN — Profile details / edit form ── */}
            <div className="lg:col-span-2 space-y-4">

              {/* Personal Info */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Personal Information</h2>
                  {editMode && <span className="text-xs text-blue-500 font-semibold">Editing…</span>}
                </div>

                {editMode ? (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[
                      { name: "name",   label: "Full Name",     type: "text",  placeholder: "Administrator name",  icon: "👤" },
                      { name: "mobile", label: "Mobile Number", type: "text",  placeholder: "10-digit number",     icon: "📱" },
                      { name: "email",  label: "Email Address", type: "email", placeholder: "admin@example.com",   icon: "✉️" },
                    ].map((f) => (
                      <div key={f.name} className={f.name === "email" ? "md:col-span-2" : ""}>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                          {f.icon} {f.label}
                        </label>
                        <input type={f.type} name={f.name} value={form[f.name]}
                          onChange={handleChange} placeholder={f.placeholder}
                          className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-600" />
                      </div>
                    ))}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">📍 Address</label>
                      <textarea name="address" value={form.address} onChange={handleChange}
                        placeholder="Office / organization address" rows={3}
                        className="w-full border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-600 resize-none" />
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

              {/* Account Info — always read-only */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
                  <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Account</h2>
                </div>
                <div className="px-6 py-2">
                  <InfoRow label="Username" value={`@${user?.username}`} icon="🆔" />
                  <div className="flex items-start gap-3 py-3">
                    <span className="text-lg w-6 shrink-0 mt-0.5">🔒</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold mb-0.5">Password</p>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-slate-400 dark:text-slate-500 font-mono tracking-widest">••••••••••</p>
                        <button type="button" onClick={() => navigate("/admin/change-password")}
                          className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 font-semibold transition underline underline-offset-2">
                          Change →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save / Cancel — only in edit mode */}
              {editMode && (
                <div className="flex items-center justify-end gap-3">
                  <button type="button" onClick={handleCancel}
                    className="px-5 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                    Discard
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex items-center gap-2 px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition disabled:opacity-50 shadow-sm shadow-blue-200">
                    {saving ? (
                      <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving…</>
                    ) : (
                      <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Save Changes</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
