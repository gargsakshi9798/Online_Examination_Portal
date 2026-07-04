import { useEffect, useState, useCallback } from "react";
import AdminLayout from "../../components/common/AdminLayout";
import {
  getAllForgotRequests,
  updateForgotRequestStatus,
  deleteForgotRequest,
} from "../../services/adminService";
import { useToast, ToastContainer, ConfirmDialog, SkeletonTable, EmptyState, Pagination, usePagination } from "../../components/ui";

/* ── helpers ── */
const fmt = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true,
      })
    : "—";

const STATUS_STYLES = {
  pending:  { badge: "bg-yellow-100 text-yellow-800 border border-yellow-300", dot: "bg-yellow-500", label: "Pending"  },
  resolved: { badge: "bg-green-100 text-green-800 border border-green-300",   dot: "bg-green-500",  label: "Resolved" },
  rejected: { badge: "bg-red-100 text-red-700 border border-red-300",         dot: "bg-red-500",    label: "Rejected" },
};

/* ── Detail / Action Modal ── */
function RequestModal({ request, onClose, onStatusUpdate }) {
  const [status,    setStatus]    = useState(request.status);
  const [adminNote, setAdminNote] = useState(request.adminNote || "");
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState("");

  const student = request.userId;

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const updated = await updateForgotRequestStatus(request._id, { status, adminNote });
      onStatusUpdate(updated);
      onClose();
    } catch {
      setError("Failed to update. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white w-full max-w-lg shadow-2xl overflow-hidden rounded-xl"
        style={{ animation: "modalSlide 0.25s cubic-bezier(.16,1,.3,1) both" }}>

        {/* Header */}
        <div className="bg-[#1a237e] px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest">Password Recovery Request</p>
            <p className="text-white font-bold text-sm mt-0.5">Review & Take Action</p>
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white text-2xl leading-none">×</button>
        </div>

        <div className="p-5 space-y-4">
          {/* Submitted info */}
          <div className="bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-700 dark:border-slate-600 rounded-xl p-4">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Submitted Details</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Name",    value: request.submittedName   },
                { label: "Email",   value: request.submittedEmail  },
                { label: "Mobile",  value: request.submittedMobile },
                { label: "Requested At", value: fmt(request.createdAt) },
              ].map((f) => (
                <div key={f.label}>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 uppercase tracking-wider">{f.label}</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 dark:text-white break-all">{f.value || "—"}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Matched student */}
          {student ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-[10px] font-bold text-green-700 uppercase tracking-wider mb-2">
                ✅ Matched Student Account
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1a237e] flex items-center justify-center text-white font-bold shrink-0">
                  {(student.name || student.username || "?")[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-100 text-sm">{student.name || "—"}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500">@{student.username} · {student.email}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${request.emailSent ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                  {request.emailSent ? "✉ Email Sent" : "✉ Email NOT Sent"}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-[10px] font-bold text-red-700 uppercase tracking-wider mb-1">
                ❌ No Matching Account Found
              </p>
              <p className="text-xs text-red-600">
                The submitted details did not match any registered student. This may be a typo or an invalid request.
              </p>
            </div>
          )}

          {/* Status selector */}
          <div>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">Update Status</p>
            <div className="grid grid-cols-3 gap-2">
              {["pending", "resolved", "rejected"].map((s) => {
                const st = STATUS_STYLES[s];
                return (
                  <button key={s} type="button" onClick={() => setStatus(s)}
                    className={`py-2.5 text-xs font-bold uppercase border-2 rounded-xl transition ${
                      status === s
                        ? s === "pending"  ? "bg-yellow-100 border-yellow-400 text-yellow-800"
                        : s === "resolved" ? "bg-green-100 border-green-500 text-green-800"
                        :                   "bg-red-100 border-red-500 text-red-700"
                        : "bg-white border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 dark:text-slate-500 hover:border-slate-400"
                    }`}>
                    <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${st.dot}`} />
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin note */}
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Admin Note (optional)
            </label>
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="e.g. Verified and credentials resent manually..."
              rows={3}
              className="w-full border border-slate-200 dark:border-slate-700 dark:border-slate-600 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50 dark:bg-slate-700 focus:bg-white dark:focus:bg-slate-600 dark:text-white resize-none"
            />
          </div>

          {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 dark:border-slate-700 px-5 py-3 flex items-center justify-between">
          <button onClick={onClose}
            className="px-4 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="px-6 py-2.5 bg-[#1a237e] hover:bg-[#283593] text-white text-sm font-bold rounded-xl transition flex items-center gap-2 disabled:opacity-60">
            {saving ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Saving…</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>Save Changes</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ Main Page ══════════════════════════════════════════════════════════════ */
export default function ForgotPasswordRequests() {
  const [requests,   setRequests]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [selected,   setSelected]   = useState(null);
  const [filter,     setFilter]     = useState("all");
  const [deleteId,   setDeleteId]   = useState(null);
  const [deleting,   setDeleting]   = useState(false);
  const [search,     setSearch]     = useState("");

  const { toasts, showToast, dismiss } = useToast();

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllForgotRequests();
      setRequests(data);
    } catch {
      showToast("Failed to load requests.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleStatusUpdate = (updated) => {
    setRequests((prev) => prev.map((r) => r._id === updated._id ? updated : r));
    showToast("Request updated successfully.", "success");
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteForgotRequest(deleteId);
      setRequests((prev) => prev.filter((r) => r._id !== deleteId));
      setDeleteId(null);
      showToast("Request deleted.", "success");
    } catch {
      showToast("Failed to delete.", "error");
    } finally {
      setDeleting(false);
    }
  };

  // Counts
  const counts = {
    all:      requests.length,
    pending:  requests.filter((r) => r.status === "pending").length,
    resolved: requests.filter((r) => r.status === "resolved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  // Filter + search
  const filtered = requests.filter((r) => {
    const matchStatus = filter === "all" || r.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (r.submittedName   || "").toLowerCase().includes(q) ||
      (r.submittedEmail  || "").toLowerCase().includes(q) ||
      (r.submittedMobile || "").toLowerCase().includes(q) ||
      (r.userId?.username || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const { paginated, paginationProps } = usePagination(filtered, 10);

  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });

  return (
    <AdminLayout>
      <ToastContainer toasts={toasts} dismiss={dismiss} />
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Request?"
        message="This action cannot be undone."
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
      <style>{`
        @keyframes modalSlide {
          from { opacity:0; transform:translateY(16px) scale(0.97); }
          to   { opacity:1; transform:translateY(0)    scale(1);    }
        }
      `}</style>

      <div className="space-y-5">

        {/* ── Page Header ── */}
        <div className="bg-[#1a237e] text-white px-6 py-4 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-blue-300 text-[10px] font-bold uppercase tracking-widest">Admin · Account Recovery</p>
              <h1 className="text-lg font-extrabold tracking-wide mt-0.5">Forgot Password Requests</h1>
              <p className="text-blue-200 text-xs mt-0.5">Review and manage student credential recovery requests</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-blue-300">{today}</span>
              <button onClick={fetchRequests}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold px-3 py-2 rounded-xl transition">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* ── Summary Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { key: "all",      label: "Total",    icon: "📋", color: "bg-slate-100 text-slate-700 dark:text-slate-200 dark:text-slate-200",   border: "border-slate-200 dark:border-slate-700 dark:border-slate-700" },
            { key: "pending",  label: "Pending",  icon: "⏳", color: "bg-yellow-100 text-yellow-800", border: "border-yellow-200" },
            { key: "resolved", label: "Resolved", icon: "✅", color: "bg-green-100 text-green-800",   border: "border-green-200"  },
            { key: "rejected", label: "Rejected", icon: "❌", color: "bg-red-100 text-red-700",       border: "border-red-200"    },
          ].map((c) => (
            <button key={c.key} onClick={() => setFilter(c.key)}
              className={`text-left p-4 rounded-2xl border-2 transition ${c.color} ${
                filter === c.key ? c.border + " shadow-md scale-[1.02]" : "border-transparent hover:scale-[1.01]"
              }`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">{c.icon}</span>
                <span className="text-2xl font-black">{counts[c.key]}</span>
              </div>
              <p className="text-xs font-bold uppercase tracking-wider opacity-70">{c.label}</p>
            </button>
          ))}
        </div>

        {/* ── Pending alert ── */}
        {counts.pending > 0 && (
          <div className="bg-yellow-50 border border-yellow-300 rounded-xl px-5 py-3 flex items-center gap-3">
            <span className="text-yellow-500 text-xl">⚠️</span>
            <p className="text-sm font-semibold text-yellow-800">
              {counts.pending} request{counts.pending > 1 ? "s" : ""} pending your review
            </p>
            <button onClick={() => setFilter("pending")}
              className="ml-auto text-xs font-bold text-yellow-700 underline hover:text-yellow-900">
              View Pending
            </button>
          </div>
        )}

        {/* ── Search + Filter bar ── */}
        <div className="bg-white border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3 flex flex-wrap gap-3 items-center shadow-sm">
          <input
            type="text"
            placeholder="Search by name, email, mobile, username…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm flex-1 min-w-[200px] outline-none focus:ring-2 focus:ring-blue-300"
          />
          <div className="flex gap-1.5">
            {["all","pending","resolved","rejected"].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`text-xs font-bold uppercase px-3 py-2 rounded-xl border transition ${
                  filter === f
                    ? "bg-[#1a237e] text-white border-[#1a237e]"
                    : "bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-700 dark:border-slate-600 hover:border-slate-400"
                }`}>
                {f}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 ml-auto">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* ── Table ── */}
        {loading ? (
          <SkeletonTable rows={5} cols={9} />
        ) : filtered.length === 0 ? (
          <div className="admin-table-wrapper">
            <EmptyState
              icon="🔑"
              title="No requests found"
              description={search || filter !== "all" ? "Try clearing filters." : "No forgot password requests submitted yet."}
              compact
            />
          </div>
        ) : (
          <div className="admin-table-wrapper">
            {/* ── Desktop Table ── */}
            <div className="admin-table-scroll hidden sm:block">
              <table className="admin-table header-navy">
                <thead>
                  <tr>
                    <th className="w-8">#</th>
                    <th>Submitted Name</th>
                    <th className="tbl-col-hide-md">Email</th>
                    <th className="tbl-col-hide-sm">Mobile</th>
                    <th>Matched Account</th>
                    <th className="tbl-col-hide-md">Email Sent</th>
                    <th>Status</th>
                    <th className="tbl-col-hide-md">Requested At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((req, idx) => {
                    const st = STATUS_STYLES[req.status] || STATUS_STYLES.pending;
                    const student = req.userId;
                    const rowCls = req.status === "pending" ? "row-info" : req.status === "rejected" ? "row-danger" : "";
                    return (
                      <tr key={req._id} className={rowCls}>
                        <td className="text-slate-400 dark:text-slate-500 text-xs w-8">{idx + 1}</td>

                        {/* Submitted Name */}
                        <td>
                          <p className="font-semibold text-slate-800 dark:text-slate-100 dark:text-white text-xs">{req.submittedName || "—"}</p>
                        </td>

                        {/* Email */}
                        <td className="tbl-col-hide-md text-xs text-slate-600 dark:text-slate-300 dark:text-slate-300 max-w-[160px] truncate">
                          {req.submittedEmail || "—"}
                        </td>

                        {/* Mobile */}
                        <td className="tbl-col-hide-sm text-xs text-slate-600 dark:text-slate-300 dark:text-slate-300 font-mono">
                          {req.submittedMobile || "—"}
                        </td>

                        {/* Matched account */}
                        <td>
                          {student ? (
                            <div className="flex items-center gap-2">
                              <div className="tbl-avatar-sm bg-[#1a237e]">
                                {(student.name || student.username || "?")[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight">{student.name || "—"}</p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 dark:text-slate-500">@{student.username}</p>
                              </div>
                            </div>
                          ) : (
                            <span className="tbl-badge bg-red-50 text-red-500 border border-red-200 text-[10px]">No match</span>
                          )}
                        </td>

                        {/* Email sent */}
                        <td className="tbl-col-hide-md">
                          <span className={`tbl-badge text-[10px] ${req.emailSent ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-500"}`}>
                            {req.emailSent ? "✓ Sent" : "Not sent"}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`tbl-badge ${st.badge} text-[10px]`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>

                        {/* Requested at */}
                        <td className="tbl-col-hide-md text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 whitespace-nowrap">{fmt(req.createdAt)}</td>

                        {/* Actions */}
                        <td>
                          <div className="flex items-center gap-1.5">
                            <button onClick={() => setSelected(req)} className="tbl-text-btn-primary">Review</button>
                            <button onClick={() => setDeleteId(req._id)} className="tbl-text-btn-danger">Del</button>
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
              {paginated.map((req) => {
                const st = STATUS_STYLES[req.status] || STATUS_STYLES.pending;
                const student = req.userId;
                return (
                  <div key={req._id} className={`p-4 hover:bg-slate-50/60 dark:hover:bg-slate-700/60 transition-colors ${req.status === "pending" ? "bg-yellow-50/30" : req.status === "rejected" ? "bg-red-50/30" : ""}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100 dark:text-white text-sm">{req.submittedName || "—"}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-500 dark:text-slate-400 dark:text-slate-500 mt-0.5">{req.submittedEmail || "—"}</p>
                      </div>
                      <span className={`tbl-badge ${st.badge} text-[10px] shrink-0`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {st.label}
                      </span>
                    </div>
                    {student && (
                      <div className="flex items-center gap-2 mb-2 text-xs text-slate-600 dark:text-slate-300 dark:text-slate-300">
                        <div className="tbl-avatar-sm bg-[#1a237e]">{(student.name || student.username || "?")[0].toUpperCase()}</div>
                        <span className="font-medium">@{student.username}</span>
                      </div>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => setSelected(req)} className="tbl-text-btn-primary flex-1 text-center">Review</button>
                      <button onClick={() => setDeleteId(req._id)} className="tbl-text-btn-danger">Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="admin-table-footer">
              <span>{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
            </div>
            {filtered.length > 10 && <Pagination {...paginationProps} />}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <RequestModal
          request={selected}
          onClose={() => setSelected(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </AdminLayout>
  );
}
