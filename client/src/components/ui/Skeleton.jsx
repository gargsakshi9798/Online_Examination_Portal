/**
 * Skeleton loaders — drop-in placeholders while data loads.
 *
 * Usage:
 *   <Skeleton />                          // plain rectangle
 *   <Skeleton variant="circle" />         // avatar
 *   <Skeleton variant="text" lines={3} /> // text block
 *   <SkeletonCard />                       // stat card
 *   <SkeletonTable rows={5} cols={5} />    // table
 *   <SkeletonList rows={4} />              // list rows
 */

/* ── Base ─────────────────────────────────────────────────────────────────── */
export function Skeleton({
  variant = "rect",
  width   = "100%",
  height  = "16px",
  rounded = "rounded-lg",
  lines   = 3,
  className = "",
}) {
  const base = `shimmer ${rounded} ${className}`;

  if (variant === "circle") {
    const sz = height || "40px";
    return <div className={`shimmer rounded-full shrink-0`} style={{ width: sz, height: sz }} />;
  }

  if (variant === "text") {
    const widths = ["100%", "85%", "70%", "90%", "60%"];
    return (
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={`shimmer rounded-md h-3`} style={{ width: widths[i % widths.length] }} />
        ))}
      </div>
    );
  }

  return <div className={base} style={{ width, height }} />;
}

/* ── Stat card skeleton ───────────────────────────────────────────────────── */
export function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-5 flex items-center gap-4">
      <Skeleton variant="circle" height="56px" />
      <div className="flex-1 space-y-2">
        <Skeleton height="10px" width="60%" />
        <Skeleton height="28px" width="40%" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 overflow-hidden">
      <div className="bg-gray-100 dark:bg-slate-700 px-5 py-4 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, i) => <Skeleton key={i} height="12px" rounded="rounded" />)}
      </div>
      <div className="divide-y divide-gray-50 dark:divide-slate-700">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-5 py-4 grid gap-4 items-center" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton key={c} height="12px" width={c === 0 ? "40px" : `${70 + (c * 7) % 25}%`} rounded="rounded" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonList({ rows = 4 }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 divide-y divide-gray-50 dark:divide-slate-700 overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <Skeleton variant="circle" height="36px" />
          <div className="flex-1 space-y-1.5">
            <Skeleton height="11px" width="50%" />
            <Skeleton height="9px"  width="70%" />
          </div>
          <Skeleton height="22px" width="60px" rounded="rounded-full" />
        </div>
      ))}
    </div>
  );
}

/* ── Dashboard skeleton (full page) ──────────────────────────────────────── */
export function SkeletonDashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <Skeleton height="28px" width="200px" />
          <Skeleton height="12px" width="150px" />
        </div>
        <Skeleton height="40px" width="130px" rounded="rounded-xl" />
      </div>
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      {/* Table */}
      <SkeletonTable rows={5} cols={5} />
    </div>
  );
}

export default Skeleton;
