/**
 * Confirmation Dialog — accessible modal with customisable icon, title, body.
 *
 * Usage:
 *   <ConfirmDialog
 *     open={showConfirm}
 *     title="Delete Student?"
 *     message="This action cannot be undone."
 *     confirmLabel="Yes, Delete"
 *     variant="danger"          // "danger" | "warning" | "info"
 *     loading={deleting}
 *     onConfirm={handleDelete}
 *     onCancel={() => setShowConfirm(false)}
 *   />
 */

const VARIANTS = {
  danger: {
    icon:    "🗑️",
    iconBg:  "bg-red-100",
    confirm: "bg-red-500 hover:bg-red-600 shadow-red-200 focus:ring-red-400",
  },
  warning: {
    icon:    "⚠️",
    iconBg:  "bg-amber-100",
    confirm: "bg-amber-500 hover:bg-amber-600 shadow-amber-200 focus:ring-amber-400",
  },
  info: {
    icon:    "ℹ️",
    iconBg:  "bg-blue-100",
    confirm: "bg-blue-600 hover:bg-blue-700 shadow-blue-200 focus:ring-blue-400",
  },
};

export function ConfirmDialog({
  open,
  title        = "Are you sure?",
  message      = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel  = "Cancel",
  variant      = "danger",
  loading      = false,
  onConfirm,
  onCancel,
  children,
}) {
  if (!open) return null;

  const v = VARIANTS[variant] || VARIANTS.danger;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] px-4 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onCancel?.(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center animate-scale-in">
        <div className={`w-14 h-14 ${v.iconBg} rounded-full flex items-center justify-center text-2xl mx-auto mb-4`}>{v.icon}</div>
        <h2 id="confirm-title" className="text-lg font-bold text-gray-800 dark:text-slate-100 mb-2">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-2 leading-relaxed">{message}</p>
        {children && <div className="mb-4">{children}</div>}
        <div className="flex gap-3 justify-center mt-5">
          <button onClick={onCancel} disabled={loading}
            className="flex-1 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-600 text-sm font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition disabled:opacity-50">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={`flex-1 px-5 py-2.5 rounded-xl text-white text-sm font-medium transition shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 flex items-center justify-center gap-2 ${v.confirm}`}>
            {loading && (<svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>)}
            {loading ? "Processing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
