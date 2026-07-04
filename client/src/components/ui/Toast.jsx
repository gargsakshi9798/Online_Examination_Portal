/**
 * Toast notification system.
 *
 * Usage:
 *   import { useToast, ToastContainer } from "../ui/Toast";
 *
 *   const { toasts, showToast } = useToast();
 *   showToast("Saved!", "success");
 *   showToast("Failed.", "error");
 *   showToast("Heads up.", "warning");
 *   showToast("Note.", "info");
 *
 *   // Render once near root or layout:
 *   <ToastContainer toasts={toasts} />
 */

import { useState, useCallback } from "react";

const ICONS = {
  success: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  warning: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const STYLES = {
  success: "bg-emerald-500 text-white shadow-emerald-200",
  error:   "bg-red-500    text-white shadow-red-200",
  warning: "bg-amber-500  text-white shadow-amber-200",
  info:    "bg-blue-500   text-white shadow-blue-200",
};

let _id = 0;

/* ── Hook ──────────────────────────────────────────────────────────────────── */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((msg, type = "success", duration = 3500) => {
    const id = ++_id;
    setToasts((prev) => [...prev, { id, msg, type, leaving: false }]);
    setTimeout(() => {
      // mark as leaving (triggers exit animation)
      setToasts((prev) => prev.map((t) => t.id === id ? { ...t, leaving: true } : t));
      // remove after animation
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 300);
    }, duration);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.map((t) => t.id === id ? { ...t, leaving: true } : t));
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 300);
  }, []);

  return { toasts, showToast, dismiss };
}

/* ── Container ─────────────────────────────────────────────────────────────── */
export function ToastContainer({ toasts, dismiss }) {
  if (!toasts?.length) return null;
  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`
            flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium
            pointer-events-auto min-w-[220px] max-w-[360px]
            ${STYLES[t.type] || STYLES.info}
            ${t.leaving ? "animate-toast-out" : "animate-toast-in"}
          `}
        >
          <span className="shrink-0">{ICONS[t.type]}</span>
          <span className="flex-1 leading-snug">{t.msg}</span>
          {dismiss && (
            <button onClick={() => dismiss(t.id)}
              className="shrink-0 opacity-70 hover:opacity-100 transition ml-1">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/* ── Simple one-off (non-hook) Toast ───────────────────────────────────────── */
export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div
      className={`
        fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl
        shadow-lg text-sm font-medium animate-toast-in pointer-events-auto
        min-w-[220px] max-w-[360px]
        ${STYLES[toast.type] || STYLES.info}
      `}
    >
      <span className="shrink-0">{ICONS[toast.type] || ICONS.info}</span>
      <span className="flex-1">{toast.msg}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100 transition">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default Toast;
