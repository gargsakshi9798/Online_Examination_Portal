import { useEffect, useState, useRef } from "react";
import {
  getAllQuestions, addQuestion, updateQuestion,
  deleteQuestion, bulkUploadQuestions,
} from "../../services/adminService";
import AdminLayout from "../../components/common/AdminLayout";
import { useToast, ToastContainer, ConfirmDialog, SkeletonList, EmptyState, Pagination, usePagination } from "../../components/ui";

// ── Constants ────────────────────────────────────────────────────────────────
const OPTION_LABELS  = ["A", "B", "C", "D"];
const DIFFICULTIES   = ["Easy", "Medium", "Hard"];
const DIFF_STYLE     = {
  Easy:   "bg-emerald-100 text-emerald-700 border-emerald-200",
  Medium: "bg-yellow-100  text-yellow-700  border-yellow-200",
  Hard:   "bg-red-100     text-red-600     border-red-200",
};
const DIFF_DOT = {
  Easy:   "bg-emerald-500",
  Medium: "bg-yellow-500",
  Hard:   "bg-red-500",
};

const emptyForm = {
  question: "", options: ["", "", "", ""],
  correctAnswer: "", category: "General",
  difficulty: "Medium", subject: "",
};

// ── Question Form Modal (Add / Edit) ─────────────────────────────────────────
function QuestionFormModal({ form, setForm, onClose, onSubmit, saving, editMode, categories }) {
  const handleOptionChange = (i, val) => {
    const opts = [...form.options];
    opts[i] = val;
    setForm({ ...form, options: opts, correctAnswer: form.correctAnswer === form.options[i] ? "" : form.correctAnswer });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100 dark:text-white">{editMode ? "✏️ Edit Question" : "➕ Add New Question"}</h2>
            <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">Fill all required fields</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 dark:hover:bg-slate-700 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <form onSubmit={onSubmit} className="px-6 py-5 space-y-5">
          {/* Question Text */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-1.5">Question Text <span className="text-red-400">*</span></label>
            <textarea value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
              placeholder="Enter the question text here..." rows={3}
              className="w-full border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-400 resize-none bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white" required />
          </div>

          {/* Category / Difficulty / Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-1.5">Category</label>
              <input value={form.category} list="cat-list"
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="e.g. Math, Science…"
                className="w-full border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white" />
              <datalist id="cat-list">
                {categories.map(c => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-1.5">Difficulty</label>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white">
                {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-1.5">Subject</label>
              <input value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Physics, OS…"
                className="w-full border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white" />
            </div>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-2">Answer Options <span className="text-red-400">*</span></label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {form.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {OPTION_LABELS[i]}
                  </span>
                  <input type="text" value={opt}
                    onChange={(e) => handleOptionChange(i, e.target.value)}
                    placeholder={`Option ${OPTION_LABELS[i]}`}
                    className="flex-1 border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white" required />
                </div>
              ))}
            </div>
          </div>

          {/* Correct Answer picker */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-2">Correct Answer <span className="text-red-400">*</span></label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {form.options.map((opt, i) => opt ? (
                <button type="button" key={i}
                  onClick={() => setForm({ ...form, correctAnswer: opt })}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition
                    ${form.correctAnswer === opt ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700" : "border-gray-200 dark:border-slate-700 dark:border-slate-600 hover:border-gray-300 dark:border-slate-600 dark:hover:border-slate-500 text-gray-600 dark:text-slate-300 dark:text-slate-300"}`}>
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0
                    ${form.correctAnswer === opt ? "border-emerald-500" : "border-gray-300 dark:border-slate-600 dark:border-slate-600"}`}>
                    {form.correctAnswer === opt && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                  </span>
                  <span className="truncate">{opt}</span>
                </button>
              ) : null)}
            </div>
            {!form.correctAnswer && <p className="text-xs text-amber-500 mt-1.5">Select the correct answer above</p>}
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:border-slate-600 text-sm font-medium text-gray-600 dark:text-slate-300 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700 transition">Cancel</button>
            <button type="submit" disabled={saving || !form.correctAnswer}
              className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition disabled:opacity-50 flex items-center justify-center gap-2">
              {saving && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>}
              {saving ? "Saving…" : editMode ? "Update Question" : "Add Question"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Bulk Upload Modal ─────────────────────────────────────────────────────────
function BulkUploadModal({ onClose, onUploaded, showToast }) {
  const [text, setText]       = useState("");
  const [errors, setErrors]   = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setText(ev.target.result);
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    setErrors([]);
    let parsed;
    try { parsed = JSON.parse(text); }
    catch { setErrors(["Invalid JSON — please check the format."]); return; }

    const arr = Array.isArray(parsed) ? parsed : parsed.questions;
    if (!Array.isArray(arr)) { setErrors(["JSON must be an array of questions or { questions: [...] }"]); return; }

    setUploading(true);
    try {
      const res = await bulkUploadQuestions(arr);
      showToast(`✅ ${res.count} questions uploaded!`);
      onUploaded();
      onClose();
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      if (serverErrors) setErrors(serverErrors);
      else setErrors([err?.response?.data?.message || "Upload failed."]);
    } finally { setUploading(false); }
  };

  const sampleJSON = JSON.stringify([
    { question: "What is 2+2?", options: ["3","4","5","6"], correctAnswer: "4", category: "Math", difficulty: "Easy", subject: "Arithmetic" },
    { question: "Capital of India?", options: ["Mumbai","Delhi","Pune","Chennai"], correctAnswer: "Delhi", category: "GK", difficulty: "Easy" }
  ], null, 2);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b dark:border-slate-700">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-slate-100 dark:text-white">📦 Bulk Upload Questions</h2>
            <p className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">Upload a JSON file or paste JSON directly</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 dark:hover:bg-slate-700 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          {/* File upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-2">Upload JSON File</label>
            <div onClick={() => fileRef.current.click()}
              className="border-2 border-dashed border-blue-200 rounded-xl p-6 text-center cursor-pointer hover:bg-blue-50 transition">
              <svg className="w-8 h-8 text-blue-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
              </svg>
              <p className="text-sm text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Click to upload <span className="text-blue-600 font-medium">.json</span> file</p>
              <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFile} />
            </div>
          </div>

          {/* OR paste */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-slate-200 dark:text-slate-200 mb-1.5">Or Paste JSON</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={8}
              placeholder={sampleJSON}
              className="w-full border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-4 py-3 text-xs font-mono outline-none focus:ring-2 focus:ring-blue-400 resize-none bg-gray-50 dark:bg-slate-700 dark:text-white" />
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 space-y-1">
              {errors.slice(0, 8).map((e, i) => (
                <p key={i} className="text-xs text-red-600">• {e}</p>
              ))}
              {errors.length > 8 && <p className="text-xs text-red-400">…and {errors.length - 8} more errors</p>}
            </div>
          )}

          {/* Sample format hint */}
          <details className="text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 cursor-pointer">
            <summary className="font-medium text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-700 dark:text-slate-200 dark:hover:text-slate-200">📋 View expected JSON format</summary>
            <pre className="mt-2 bg-gray-50 dark:bg-slate-700 rounded-lg p-3 text-[11px] overflow-x-auto border border-gray-100 dark:border-slate-700 dark:border-slate-600 text-gray-600 dark:text-slate-300 dark:text-slate-300">{sampleJSON}</pre>
          </details>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 dark:border-slate-600 text-sm font-medium text-gray-600 dark:text-slate-300 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 dark:hover:bg-slate-700">Cancel</button>
            <button onClick={handleUpload} disabled={uploading || !text.trim()}
              className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {uploading && <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>}
              {uploading ? "Uploading…" : "Upload Questions"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
function ManageQuestions() {
  const [questions, setQuestions]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState("");
  const [filterCat, setFilterCat]     = useState("All");
  const [filterDiff, setFilterDiff]   = useState("All");
  const [sortDiff, setSortDiff]       = useState("None"); // None | asc | desc
  const [expandedId, setExpandedId]   = useState(null);

  // selection for bulk delete
  const [selected, setSelected]       = useState(new Set());

  // modals
  const [showModal, setShowModal]     = useState(false);
  const [form, setForm]               = useState(emptyForm);
  const [editId, setEditId]           = useState(null);
  const [saving, setSaving]           = useState(false);
  const [deleteCtx, setDeleteCtx]     = useState(null); // { ids: [...] }
  const [deleting, setDeleting]       = useState(false);
  const [showBulk, setShowBulk]       = useState(false);

  const { toasts, showToast, dismiss }  = useToast();

  // fetch
  const fetchQuestions = async () => {
    try { const data = await getAllQuestions(); setQuestions(data); }
    catch { showToast("Failed to load questions.", "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { fetchQuestions(); }, []);

  // derived — unique categories from real data
  const categories = ["All", ...new Set(questions.map(q => q.category || "General").filter(Boolean))];

  // filter + search + sort pipeline
  const DIFF_ORDER = { Easy: 1, Medium: 2, Hard: 3 };
  let filtered = questions.filter((q) => {
    const sq = search.toLowerCase();
    const matchSearch =
      q.question.toLowerCase().includes(sq) ||
      (q.category || "").toLowerCase().includes(sq) ||
      (q.subject  || "").toLowerCase().includes(sq) ||
      q.options.some(o => o.toLowerCase().includes(sq));
    const matchCat  = filterCat  === "All" || (q.category || "General") === filterCat;
    const matchDiff = filterDiff === "All" || q.difficulty === filterDiff;
    return matchSearch && matchCat && matchDiff;
  });
  if (sortDiff === "asc")  filtered = [...filtered].sort((a,b) => (DIFF_ORDER[a.difficulty]||2) - (DIFF_ORDER[b.difficulty]||2));
  if (sortDiff === "desc") filtered = [...filtered].sort((a,b) => (DIFF_ORDER[b.difficulty]||2) - (DIFF_ORDER[a.difficulty]||2));

  // modal helpers
  const openAdd  = () => { setForm(emptyForm); setEditId(null); setShowModal(true); };
  const openEdit = (q) => {
    setForm({ question: q.question, options: [...q.options], correctAnswer: q.correctAnswer,
      category: q.category || "General", difficulty: q.difficulty || "Medium", subject: q.subject || "" });
    setEditId(q._id); setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditId(null); setForm(emptyForm); };

  // save (add / edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.correctAnswer) return;
    setSaving(true);
    try {
      if (editId) {
        const updated = await updateQuestion(editId, form);
        setQuestions(p => p.map(q => q._id === editId ? updated : q));
        showToast("Question updated.");
      } else {
        const newQ = await addQuestion(form);
        setQuestions(p => [newQ, ...p]);
        showToast("Question added.");
      }
      closeModal();
    } catch (err) {
      showToast(err?.response?.data?.message || "Failed to save question.", "error");
    } finally { setSaving(false); }
  };

  // single delete
  const handleDelete = async (ids) => {
    setDeleting(true);
    try {
      await Promise.all(ids.map(id => deleteQuestion(id)));
      setQuestions(p => p.filter(q => !ids.includes(q._id)));
      setSelected(new Set());
      showToast(`${ids.length} question${ids.length > 1 ? "s" : ""} deleted.`);
    } catch { showToast("Failed to delete.", "error"); }
    finally { setDeleting(false); setDeleteCtx(null); }
  };

  // selection helpers
  const toggleSelect = (id) => setSelected(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll    = () => setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map(q => q._id)));
  const allSelected  = filtered.length > 0 && selected.size === filtered.length;

  // stats
  const counts = { Easy: 0, Medium: 0, Hard: 0 };
  questions.forEach(q => { if (counts[q.difficulty] !== undefined) counts[q.difficulty]++; });

  // pagination (after filter)
  const { page, setPage, paginated, paginationProps } = usePagination(filtered, 15);

  return (
    <AdminLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />

      {/* ── Modals ── */}
      {showModal && (
        <QuestionFormModal form={form} setForm={setForm} onClose={closeModal}
          onSubmit={handleSubmit} saving={saving} editMode={!!editId} categories={categories} />
      )}
      <ConfirmDialog
        open={!!deleteCtx}
        title={deleteCtx?.ids?.length > 1 ? `Delete ${deleteCtx.ids.length} Questions?` : "Delete Question?"}
        message="This action cannot be undone."
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={() => handleDelete(deleteCtx.ids)}
        onCancel={() => setDeleteCtx(null)}
      />
      {showBulk && (
        <BulkUploadModal onClose={() => setShowBulk(false)}
          onUploaded={fetchQuestions} showToast={showToast} />
      )}

      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Question Management</h1>
          <p className="text-sm text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{questions.length} questions in bank</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowBulk(true)}
            className="flex items-center gap-2 border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2.5 rounded-xl text-sm font-medium transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
            Bulk Upload
          </button>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition shadow-sm shadow-blue-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
            Add Question
          </button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total",  value: questions.length, color: "text-blue-600",    bg: "bg-blue-50",    dot: "bg-blue-500" },
          { label: "Easy",   value: counts.Easy,      color: "text-emerald-600", bg: "bg-emerald-50", dot: "bg-emerald-500" },
          { label: "Medium", value: counts.Medium,    color: "text-yellow-600",  bg: "bg-yellow-50",  dot: "bg-yellow-500" },
          { label: "Hard",   value: counts.Hard,      color: "text-red-600",     bg: "bg-red-50",     dot: "bg-red-500" },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl px-4 py-3 flex items-center gap-3`}>
            <span className={`w-3 h-3 rounded-full ${s.dot} shrink-0`} />
            <div>
        <p className="text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{loading ? "—" : s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-wrap gap-3 mb-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" placeholder="Search questions, options, category, subject…"
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white placeholder-gray-400 dark:placeholder-slate-500" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:text-gray-600 dark:text-slate-300 text-lg leading-none">&times;</button>}
        </div>

        {/* Category filter */}
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}
          className="border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white min-w-[140px]">
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>

        {/* Difficulty filter */}
        <select value={filterDiff} onChange={(e) => setFilterDiff(e.target.value)}
          className="border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white min-w-[130px]">
          <option value="All">All Levels</option>
          {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
        </select>

        {/* Sort by difficulty */}
        <select value={sortDiff} onChange={(e) => setSortDiff(e.target.value)}
          className="border border-gray-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-100 dark:text-white min-w-[160px]">
          <option value="None">Sort: Default</option>
          <option value="asc">Sort: Easy → Hard</option>
          <option value="desc">Sort: Hard → Easy</option>
        </select>

        {/* Result count */}
        <span className="flex items-center bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 dark:text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-full whitespace-nowrap">
          {filtered.length} / {questions.length}
        </span>
      </div>

      {/* ── Bulk actions bar (shown when items are selected) ── */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 mb-4 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
          <span className="text-sm font-semibold text-blue-700">{selected.size} selected</span>
          <button onClick={() => setDeleteCtx({ ids: [...selected] })}
            className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            Delete Selected
          </button>
          <button onClick={() => setSelected(new Set())} className="text-xs text-blue-500 hover:underline ml-auto">Clear selection</button>
        </div>
      )}

      {/* ── Question list ── */}
      <div className="bg-white dark:bg-slate-800 shadow-sm rounded-2xl border border-gray-100 dark:border-slate-700 dark:border-slate-700 overflow-hidden">
        {/* Table header with select-all */}
        {!loading && filtered.length > 0 && (
          <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-gray-50/60 dark:bg-slate-800/60 dark:bg-slate-900/60">
            <input type="checkbox" checked={allSelected} onChange={toggleAll}
              className="w-4 h-4 accent-blue-600 cursor-pointer" />
            <span className="text-xs text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 font-medium">
              {allSelected ? "Deselect all" : `Select all ${filtered.length}`}
            </span>
            <span className="ml-auto text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">Click row to expand options</span>
          </div>
        )}

        <div className="divide-y divide-gray-50 dark:divide-slate-700">
          {loading ? (
            <SkeletonList rows={6} />
          ) : filtered.length === 0 ? (
            <EmptyState
              variant={search || filterCat !== "All" || filterDiff !== "All" ? "search" : "questions"}
              action={!search ? { label: "Add Question", onClick: openAdd } : undefined}
              secondaryAction={!search ? { label: "Bulk Upload", onClick: () => setShowBulk(true) } : undefined}
            />
          ) : (
            paginated.map((q, idx) => {
              const diff = q.difficulty || "Medium";
              const cat  = q.category  || "General";
              const isExpanded = expandedId === q._id;
              const isChecked  = selected.has(q._id);

              return (
                <div key={q._id} className={`px-5 py-4 hover:bg-gray-50/60 dark:bg-slate-800/60 dark:hover:bg-slate-700/60 transition ${isChecked ? "bg-blue-50/40 dark:bg-blue-900/10" : ""}`}>
                  <div className="flex items-start gap-3">
                    {/* Checkbox */}
                    <input type="checkbox" checked={isChecked} onChange={() => toggleSelect(q._id)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-4 h-4 accent-blue-600 cursor-pointer mt-1 shrink-0" />

                    {/* Index */}
                    <span className="w-6 h-6 rounded-md bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 dark:text-white leading-relaxed cursor-pointer"
                        onClick={() => setExpandedId(isExpanded ? null : q._id)}>
                        {q.question}
                      </p>

                      {/* Tags row */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${DIFF_STYLE[diff]}`}>
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${DIFF_DOT[diff]} mr-1`} />
                          {diff}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                          {cat}
                        </span>
                        {q.subject && (
                          <span className="text-[11px] text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 px-2 py-0.5 rounded-full bg-gray-50 dark:bg-slate-700 border border-gray-100 dark:border-slate-700 dark:border-slate-600">
                            {q.subject}
                          </span>
                        )}
                        <button onClick={() => setExpandedId(isExpanded ? null : q._id)}
                          className="text-[11px] text-blue-500 hover:underline flex items-center gap-1 ml-1">
                          {isExpanded ? "Hide options" : "Show options"}
                          <svg className={`w-3 h-3 transition-transform ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                          </svg>
                        </button>
                      </div>

                      {/* Expanded options */}
                      {isExpanded && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, i) => (
                            <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm border
                              ${opt === q.correctAnswer ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700" : "bg-gray-50 dark:bg-slate-700 border-gray-100 dark:border-slate-700 dark:border-slate-600 text-gray-600 dark:text-slate-300 dark:text-slate-300"}`}>
                              <span className={`text-xs font-bold w-4 shrink-0 ${opt === q.correctAnswer ? "text-emerald-600" : "text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500"}`}>
                                {OPTION_LABELS[i]}
                              </span>
                              <span className="flex-1">{opt}</span>
                              {opt === q.correctAnswer && (
                                <svg className="w-3.5 h-3.5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                                </svg>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => openEdit(q)} title="Edit"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button onClick={() => setDeleteCtx({ ids: [q._id] })} title="Delete"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {!loading && questions.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-100 dark:border-slate-700 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50 flex justify-between text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">
            <span>Showing {filtered.length} of {questions.length} questions</span>
            <span>{selected.size > 0 ? `${selected.size} selected` : "Check boxes to select"}</span>
          </div>
        )}
        {!loading && filtered.length > 15 && (
          <Pagination {...paginationProps} />
        )}
      </div>
    </AdminLayout>
  );
}

export default ManageQuestions;
