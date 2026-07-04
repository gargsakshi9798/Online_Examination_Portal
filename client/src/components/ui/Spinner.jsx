/**
 * Loading Spinner — multiple sizes and variants.
 *
 * Usage:
 *   <Spinner />                   // medium, blue
 *   <Spinner size="sm" />
 *   <Spinner size="lg" color="white" />
 *   <Spinner fullScreen />        // full-page overlay
 *   <Spinner inline />            // inline inside buttons
 */

const SIZE = {
  xs: "w-3.5 h-3.5 border-[2px]",
  sm: "w-5 h-5   border-[2px]",
  md: "w-8 h-8   border-[3px]",
  lg: "w-12 h-12 border-[3px]",
  xl: "w-16 h-16 border-4",
};

const TRACK = {
  blue:  "border-blue-200  border-t-blue-600",
  white: "border-white/30  border-t-white",
  gray:  "border-gray-200  border-t-gray-500",
  green: "border-emerald-200 border-t-emerald-600",
  red:   "border-red-200   border-t-red-600",
};

export function Spinner({ size = "md", color = "blue", fullScreen = false, inline = false, label = "Loading…" }) {
  const ring = `rounded-full animate-spin ${SIZE[size] || SIZE.md} ${TRACK[color] || TRACK.blue}`;

  if (inline) return <span className={ring} aria-label={label} role="status" />;

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm gap-4">
        <div className={ring} role="status" aria-label={label} />
        <p className="text-sm text-gray-500 font-medium animate-pulse">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={ring} role="status" aria-label={label} />
      <p className="text-sm text-gray-400 animate-pulse">{label}</p>
    </div>
  );
}

/** Three-dot pulse loader — good for buttons */
export function DotLoader({ color = "bg-white" }) {
  return (
    <span className="flex items-center gap-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className={`w-1.5 h-1.5 rounded-full ${color} animate-bounce`}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

export default Spinner;
