/**
 * Pagination component — works with any list.
 *
 * Usage:
 *   const [page, setPage] = useState(1);
 *   const PAGE_SIZE = 10;
 *   const paged = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);
 *
 *   <Pagination
 *     page={page}
 *     total={filtered.length}
 *     pageSize={PAGE_SIZE}
 *     onPageChange={setPage}
 *   />
 *
 * Helper hook:
 *   const { page, setPage, paginate, paginationProps } = usePagination(data, 10);
 *   // paginationProps spreads directly: <Pagination {...paginationProps} />
 */

import { useMemo, useState } from "react";

/* ── Hook ──────────────────────────────────────────────────────────────────── */
export function usePagination(data = [], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  // Reset to page 1 when data length changes significantly
  const safePageSize = pageSize > 0 ? pageSize : 10;
  const safePage     = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * safePageSize;
    return data.slice(start, start + safePageSize);
  }, [data, safePage, safePageSize]);

  const handleSetPage = (p) => {
    const clamped = Math.max(1, Math.min(p, totalPages));
    setPage(clamped);
  };

  return {
    page: safePage,
    setPage: handleSetPage,
    paginated,
    totalPages,
    paginationProps: {
      page: safePage,
      total: data.length,
      pageSize: safePageSize,
      onPageChange: handleSetPage,
    },
  };
}

/* ── Component ─────────────────────────────────────────────────────────────── */
export function Pagination({
  page,
  total,
  pageSize,
  onPageChange,
  showInfo = true,
  compact  = false,
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end   = Math.min(page * pageSize, total);

  // Build page number buttons (show at most 5 pages)
  const getPages = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 3) return [1, 2, 3, 4, 5];
    if (page >= totalPages - 2) return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [page - 2, page - 1, page, page + 1, page + 2];
  };

  const pages = getPages();

  const btnBase = "flex items-center justify-center rounded-lg text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1 disabled:opacity-40 disabled:cursor-not-allowed";
  const sizeClass = compact ? "w-7 h-7 text-xs" : "w-9 h-9";

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 ${compact ? "py-2 px-3" : "py-4 px-5"}`}>
      {showInfo && (
        <p className="text-xs text-gray-400 dark:text-slate-400 order-2 sm:order-1">
          Showing <span className="font-semibold text-gray-600 dark:text-slate-200">{total === 0 ? 0 : start}–{end}</span> of{" "}
          <span className="font-semibold text-gray-600 dark:text-slate-200">{total}</span> entries
        </p>
      )}

      <div className="flex items-center gap-1 order-1 sm:order-2">
        <button onClick={() => onPageChange(1)} disabled={page === 1}
          className={`${btnBase} ${sizeClass} text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700`} title="First page">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7M18 19l-7-7 7-7" /></svg>
        </button>
        <button onClick={() => onPageChange(page - 1)} disabled={page === 1}
          className={`${btnBase} ${sizeClass} text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700`} title="Previous">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>

        {pages[0] > 1 && (
          <>
            <button onClick={() => onPageChange(1)} className={`${btnBase} ${sizeClass} text-gray-500 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700`}>1</button>
            {pages[0] > 2 && <span className="px-1 text-gray-300 dark:text-slate-500 text-sm">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button key={p} onClick={() => onPageChange(p)}
            className={`${btnBase} ${sizeClass} ${
              p === page
                ? "bg-blue-600 text-white shadow-sm shadow-blue-200"
                : "text-gray-600 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-700"
            }`}>{p}</button>
        ))}

        {pages[pages.length - 1] < totalPages && (
          <>
            {pages[pages.length - 1] < totalPages - 1 && <span className="px-1 text-gray-300 dark:text-slate-500 text-sm">…</span>}
            <button onClick={() => onPageChange(totalPages)} className={`${btnBase} ${sizeClass} text-gray-500 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700`}>{totalPages}</button>
          </>
        )}

        <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages}
          className={`${btnBase} ${sizeClass} text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700`} title="Next">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </button>
        <button onClick={() => onPageChange(totalPages)} disabled={page === totalPages}
          className={`${btnBase} ${sizeClass} text-gray-400 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700`} title="Last page">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M6 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

export default Pagination;
