import { useEffect, useState, useCallback } from "react";
import {
  getAllStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  getStudentById,
  getStudentExamHistory,
  toggleStudentStatus,
} from "../../services/adminService";
import AdminLayout from "../../components/common/AdminLayout";
import { useToast, ToastContainer, ConfirmDialog, SkeletonTable, EmptyState, Pagination, usePagination } from "../../components/ui";

const emptyForm = {
  name: "", username: "", dob: "", email: "",
  mobile: "", college: "", course: "", branch: "", address: "",
};

const STATUS_OPTS = ["All Status", "Active", "Inactive"];

// ── Student Form Modal (Add / Edit) ──────────────────────────────────────────
function StudentModal({ mode, initial, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try { await onSave(form); }
    catch (err) { setError(err?.response?.data?.message || "Something went wrong."); setSaving(false); }
  };

  const fields = [
    { name: "name",     label: "Full Name",    type: "text",  placeholder: "Student full name",  half: true },
    { name: "username", label: "Username *",   type: "text",  placeholder: "Login username",     half: true },
    { name: "dob",      label: "Date of Birth *", type: "date", placeholder: "",                half: true },
    { name: "email",    label: "Email",        type: "email", placeholder: "student@email.com",  half: true },
    { name: "mobile",   label: "Mobile",       type: "text",  placeholder: "10-digit number",    half: true },
    { name: "college",  label: "College",      type: "text",  placeholder: "College name",       half: true },
    { name: "course",   label: "Course",       type: "text",  placeholder: "e.g. B.Tech",        half: true },
    { name: "branch",   label: "Branch",       type: "text",  placeholder: "e.g. Computer Sci",  half: true },
    { name: "address",  label: "Address",      type: "text",  placeholder: "Full address",       half: false },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100 dark:text-white">
            {mode === "add" ? "➕ Add New Student" : "✏️ Edit Student"}
          </h2>
          <button onClick={onClose} className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-700 dark:text-slate-200 dark:hover:text-slate-200 text-2xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5">
          {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-lg">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.name} className={f.half ? "" : "md:col-span-2"}>
                <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 dark:text-slate-300 mb-1">{f.label}</label>
                <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                  placeholder={f.placeholder} required={f.name === "username" || f.name === "dob"}
                  className="w-full border border-gray-300 dark:border-slate-600 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 transition bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 dark:border-slate-600 text-gray-600 dark:text-slate-300 dark:text-slate-300 text-sm hover:bg-gray-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition">Cancel</button>
            <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition disabled:opacity-50">
              {saving ? "Saving..." : mode === "add" ? "Add Student" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── User Profile Slide-over Panel ─────────────────────────────────────────────
function ProfilePanel({ studentId, onClose, onEdit }) {
  const [student, setStudent]   = useState(null);
  const [history, setHistory]   = useState([]);
  const [tab, setTab]           = useState("profile"); // "profile" | "history"
  const [loading, setLoading]   = useState(true);
  const [histLoading, setHistLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await getStudentById(studentId);
        setStudent(s);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    load();
  }, [studentId]);

  const loadHistory = useCallback(async () => {
    if (history.length > 0) return; // already loaded
    setHistLoading(true);
    try {
      const data = await getStudentExamHistory(studentId);
      setHistory(data);
    } catch { /* ignore */ }
    finally { setHistLoading(false); }
  }, [studentId, history.length]);

  useEffect(() => {
    if (tab === "history") loadHistory();
  }, [tab, loadHistory]);

  const avgScore = history.length
    ? (history.reduce((s, r) => s + r.score, 0) / history.length).toFixed(1) : "—";

  const infoRow = (label, value) => (
    <div key={label} className="flex items-start gap-3 py-2.5 border-b border-gray-50 dark:border-slate-700 last:border-0">
      <span className="text-xs font-medium text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 w-28 shrink-0 pt-0.5">{label}</span>
      <span className="text-sm text-gray-700 dark:text-slate-200 dark:text-slate-200 font-medium break-all">{value || "—"}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/40" onClick={onClose} />
      {/* Panel */}
      <div className="w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl flex flex-col h-full overflow-hidden animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <h2 className="text-base font-semibold">User Profile</h2>
          <button onClick={onClose} className="text-white/70 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : !student ? (
          <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm">Failed to load profile.</div>
        ) : (
          <>
            {/* Avatar + name */}
            <div className="flex flex-col items-center py-6 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-gray-50 dark:bg-slate-900">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg overflow-hidden mb-3">
                {student.profilePhoto
                  ? <img src={student.profilePhoto} alt="" className="w-20 h-20 object-cover" />
                  : (student.name || student.username)[0].toUpperCase()}
              </div>
              <p className="text-lg font-bold text-gray-800 dark:text-slate-100 dark:text-white">{student.name || student.username}</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{student.username}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${student.isActive !== false ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-500"}`}>
                  {student.isActive !== false ? "● Active" : "● Inactive"}
                </span>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {student.course || "Student"}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-white dark:bg-slate-800 shrink-0">
              {["profile", "history"].map((t) => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-3 text-sm font-medium transition border-b-2 ${tab === t ? "border-blue-600 text-blue-600" : "border-transparent text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-600 dark:text-slate-300 dark:hover:text-slate-300"}`}>
                  {t === "profile" ? "👤 Profile" : "📋 Exam History"}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {tab === "profile" && (
                <div>
                  {infoRow("Full Name", student.name)}
                  {infoRow("Username", student.username)}
                  {infoRow("Email", student.email)}
                  {infoRow("Mobile", student.mobile)}
                  {infoRow("Date of Birth", student.dob ? new Date(student.dob).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : null)}
                  {infoRow("College", student.college)}
                  {infoRow("Course", student.course)}
                  {infoRow("Branch", student.branch)}
                  {infoRow("Address", student.address)}
                  {infoRow("Joined", student.createdAt ? new Date(student.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null)}
                </div>
              )}
              {tab === "history" && (
                <div>
                  {histLoading ? (
                    <div className="space-y-3 mt-2">
                      {[1,2,3].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
                    </div>
                  ) : history.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-sm">No exam attempts yet.</div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        {[
                          { label: "Attempts", value: history.length, color: "text-blue-600" },
                          { label: "Avg Score", value: avgScore, color: "text-violet-600" },
                          { label: "Best Score", value: Math.max(...history.map(r => r.score)), color: "text-emerald-600" },
                        ].map(stat => (
                          <div key={stat.label} className="bg-gray-50 dark:bg-slate-700 rounded-xl p-3 text-center">
                            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                            <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{stat.label}</p>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2">
                        {history.map((r, i) => (
                          <div key={r._id} className="flex items-center gap-3 bg-gray-50 dark:bg-slate-700 rounded-xl px-4 py-3">
                            <span className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium w-5 shrink-0">#{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{new Date(r.examDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</p>
                            </div>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${r.score >= 7 ? "bg-emerald-100 text-emerald-700" : r.score >= 4 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-600"}`}>
                              {r.score} pts
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="shrink-0 px-6 py-4 border-t border-gray-100 dark:border-slate-700 dark:border-slate-700 flex gap-3">
              <button onClick={() => { onEdit(student); onClose(); }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-xl transition">
                ✏️ Edit Student
              </button>
              <button onClick={onClose}
                className="flex-1 border border-gray-300 dark:border-slate-600 dark:border-slate-600 text-gray-600 dark:text-slate-300 dark:text-slate-300 text-sm font-medium py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition">
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function ManageStudents() {
  const [students, setStudents]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [filterCourse, setFilterCourse] = useState("All Courses");
  const [filterStatus, setFilterStatus] = useState("All Status");

  const { toasts, showToast, dismiss }  = useToast();

  // modals
  const [modal, setModal]               = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [profileId, setProfileId]       = useState(null);
  const [togglingId, setTogglingId]     = useState(null);

  // fetch all students
  const fetchStudents = async () => {
    try {
      const data = await getAllStudents();
      setStudents(data);
    } catch { showToast("Failed to load students.", "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchStudents(); }, []);

  const toFormValues = (s) => ({
    name: s.name || "", username: s.username || "",
    dob: s.dob ? s.dob.split("T")[0] : "",
    email: s.email || "", mobile: s.mobile || "",
    college: s.college || "", course: s.course || "",
    branch: s.branch || "", address: s.address || "",
  });

  // add
  const handleAdd = async (form) => {
    const created = await addStudent(form);
    setStudents((p) => [created, ...p]);
    setModal(null);
    showToast("Student added successfully.", "success");
  };

  // edit
  const handleUpdate = async (form) => {
    const updated = await updateStudent(modal.student._id, form);
    setStudents((p) => p.map((s) => (s._id === updated._id ? updated : s)));
    setModal(null);
    showToast("Student updated successfully.", "success");
  };

  // delete
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget._id);
      setStudents((p) => p.filter((s) => s._id !== deleteTarget._id));
      setDeleteTarget(null);
      showToast("Student deleted.", "success");
    } catch { showToast("Failed to delete student.", "error"); }
    finally { setDeleting(false); }
  };

  // toggle active/inactive
  const handleToggle = async (student) => {
    setTogglingId(student._id);
    try {
      const res = await toggleStudentStatus(student._id);
      setStudents((p) => p.map((s) => s._id === student._id ? { ...s, isActive: res.isActive } : s));
      showToast(`Student ${res.isActive ? "activated" : "deactivated"}.`, res.isActive ? "success" : "warning");
    } catch { showToast("Failed to update status.", "error"); }
    finally { setTogglingId(null); }
  };

  // filter pipeline
  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchSearch =
      (s.name || "").toLowerCase().includes(q) ||
      (s.username || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q) ||
      (s.college || "").toLowerCase().includes(q) ||
      (s.mobile || "").includes(q);
    const matchCourse = filterCourse === "All Courses" || (s.course || "").toLowerCase() === filterCourse.toLowerCase();
    const matchStatus = filterStatus === "All Status" ||
      (filterStatus === "Active" ? s.isActive !== false : s.isActive === false);
    return matchSearch && matchCourse && matchStatus;
  });

  // unique courses from actual data for filter dropdown
  const actualCourses = ["All Courses", ...new Set(students.map((s) => s.course).filter(Boolean))];

  // pagination
  const { page, setPage, paginated, paginationProps } = usePagination(filtered, 10);

  return (
    <AdminLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
          <p className="text-sm text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">
            {students.length} registered · {students.filter(s => s.isActive !== false).length} active
          </p>
        </div>
        <button onClick={() => setModal({ mode: "add" })}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition flex items-center gap-2 whitespace-nowrap shadow-sm shadow-blue-200">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Student
        </button>
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search by name, username, email, mobile or college…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-300 dark:border-slate-600 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400 transition bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-600 dark:text-slate-300 text-lg leading-none">&times;</button>
          )}
        </div>

        {/* Course filter */}
        <select value={filterCourse} onChange={(e) => setFilterCourse(e.target.value)}
          className="border border-gray-300 dark:border-slate-600 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 transition bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white min-w-[140px]">
          {actualCourses.map((c) => <option key={c}>{c}</option>)}
        </select>

        {/* Status filter */}
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 dark:border-slate-600 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 transition bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white min-w-[130px]">
          {STATUS_OPTS.map((s) => <option key={s}>{s}</option>)}
        </select>

        {/* Count badge */}
        <div className="flex items-center shrink-0">
          <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
            {filtered.length} / {students.length} users
          </span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="admin-table-wrapper">
        {loading ? (
          <SkeletonTable rows={6} cols={7} />
        ) : filtered.length === 0 ? (
          <EmptyState
            variant={search || filterCourse !== "All Courses" || filterStatus !== "All Status" ? "search" : "students"}
            action={!search ? { label: "Add Student", onClick: () => setModal({ mode: "add" }) } : undefined}
          />
        ) : (
          <>
            {/* ── Desktop Table ── */}
            <div className="admin-table-scroll hidden sm:block">
              <table className="admin-table header-blue">
                <thead>
                  <tr>
                    <th className="w-10">#</th>
                    <th>Student</th>
                    <th className="tbl-col-hide-md">Contact</th>
                    <th className="tbl-col-hide-md">College / Course</th>
                    <th className="tbl-col-hide-sm">DOB</th>
                    <th className="text-center">Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((student, i) => {
                    const active = student.isActive !== false;
                    const initial = (student.name || student.username)[0].toUpperCase();
                    return (
                      <tr key={student._id}>
                        <td className="text-slate-400 dark:text-slate-500 text-xs font-medium w-10">{(paginationProps.page - 1) * 10 + i + 1}</td>

                        {/* Student */}
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="tbl-avatar bg-gradient-to-br from-blue-400 to-blue-600">
                              {student.profilePhoto
                                ? <img src={student.profilePhoto} alt="" className="w-full h-full object-cover" />
                                : initial}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 dark:text-slate-100 dark:text-white leading-tight text-sm">
                                {student.name || <span className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 font-normal italic">No name</span>}
                              </p>
                              <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">@{student.username}</p>
                            </div>
                          </div>
                        </td>

                        {/* Contact */}
                        <td className="tbl-col-hide-md">
                          <p className="text-gray-600 dark:text-slate-300 dark:text-slate-300 text-xs">{student.email || "—"}</p>
                          <p className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs mt-0.5">{student.mobile || "—"}</p>
                        </td>

                        {/* College / Course */}
                        <td className="tbl-col-hide-md">
                          <p className="text-gray-700 dark:text-slate-200 dark:text-slate-200 text-xs font-medium truncate max-w-[160px]">{student.college || "—"}</p>
                          <p className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs mt-0.5">
                            {student.course || "—"}{student.branch ? ` / ${student.branch}` : ""}
                          </p>
                        </td>

                        {/* DOB */}
                        <td className="tbl-col-hide-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs whitespace-nowrap">
                          {student.dob ? new Date(student.dob).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                        </td>

                        {/* Status toggle */}
                        <td className="text-center">
                          <button
                            onClick={() => handleToggle(student)}
                            disabled={togglingId === student._id}
                            title={active ? "Click to deactivate" : "Click to activate"}
                            className={`tbl-badge border cursor-pointer transition-all
                              ${active
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 hover:shadow-sm"
                                : "bg-red-50 text-red-500 border-red-200 hover:bg-red-100 hover:shadow-sm"}
                              ${togglingId === student._id ? "opacity-50 cursor-not-allowed" : ""}`}>
                            {togglingId === student._id
                              ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              : <span className={`w-2 h-2 rounded-full ${active ? "bg-emerald-500" : "bg-red-400"}`} />}
                            {active ? "Active" : "Inactive"}
                          </button>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="flex items-center justify-center gap-1.5">
                            <button onClick={() => setProfileId(student._id)} title="View Profile" className="tbl-btn-view">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button onClick={() => setModal({ mode: "edit", student })} title="Edit" className="tbl-btn-edit">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button onClick={() => setDeleteTarget(student)} title="Delete" className="tbl-btn-delete">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── Mobile Cards (< sm) ── */}
            <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
              {paginated.map((student) => {
                const active = student.isActive !== false;
                const initial = (student.name || student.username)[0].toUpperCase();
                return (
                  <div key={student._id} className="p-4 hover:bg-blue-50/40 dark:hover:bg-slate-700/40 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="tbl-avatar bg-gradient-to-br from-blue-400 to-blue-600">
                        {student.profilePhoto
                          ? <img src={student.profilePhoto} alt="" className="w-full h-full object-cover" />
                          : initial}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 dark:text-slate-100 dark:text-white text-sm truncate">
                          {student.name || <span className="text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 italic">No name</span>}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{student.username}</p>
                      </div>
                      <span className={`tbl-badge border text-[10px] ${active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-500 border-red-200"}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-red-400"}`} />
                        {active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mb-3">
                      <span className="truncate">{student.email || "No email"}</span>
                      <span>{student.mobile || "No mobile"}</span>
                      <span className="truncate col-span-2">{student.college || "—"} {student.course ? `· ${student.course}` : ""}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setProfileId(student._id)} className="tbl-btn-view"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg></button>
                      <button onClick={() => setModal({ mode: "edit", student })} className="tbl-btn-edit"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                      <button onClick={() => setDeleteTarget(student)} className="tbl-btn-delete"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      <button onClick={() => handleToggle(student)} disabled={togglingId === student._id} className="tbl-btn-toggle ml-auto">
                        {togglingId === student._id
                          ? <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Footer */}
        {!loading && students.length > 0 && (
          <div className="admin-table-footer">
            <span>Total: <strong className="text-gray-700 dark:text-slate-200 dark:text-slate-200">{students.length}</strong></span>
            <span>Active: <strong className="text-emerald-600">{students.filter(s => s.isActive !== false).length}</strong></span>
            <span>Inactive: <strong className="text-red-500">{students.filter(s => s.isActive === false).length}</strong></span>
            {(search || filterCourse !== "All Courses" || filterStatus !== "All Status") && (
              <span className="ml-auto">Showing: <strong className="text-blue-600">{filtered.length}</strong></span>
            )}
          </div>
        )}
        {!loading && filtered.length > 10 && <Pagination {...paginationProps} />}
      </div>

      {/* ── Modals ── */}
      {modal && (
        <StudentModal mode={modal.mode}
          initial={modal.mode === "edit" ? toFormValues(modal.student) : emptyForm}
          onClose={() => setModal(null)}
          onSave={modal.mode === "add" ? handleAdd : handleUpdate} />
      )}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Student?"
        message={`Are you sure you want to delete "${deleteTarget?.name || deleteTarget?.username}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      {profileId && (
        <ProfilePanel studentId={profileId} onClose={() => setProfileId(null)}
          onEdit={(s) => setModal({ mode: "edit", student: s })} />
      )}
    </AdminLayout>
  );
}

export default ManageStudents;
