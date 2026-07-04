import { useState } from "react";

/**
 * Dismissible welcome/greeting banner for dashboards.
 * Props:
 *   name      — user display name
 *   role      — "student" | "admin"
 *   subtitle  — optional tagline
 *   stats     — array of { label, value } shown as pills (optional)
 *   onAction  — optional CTA callback
 *   actionLabel — CTA button text
 */
export default function WelcomeBanner({
  name,
  role = "student",
  subtitle,
  stats = [],
  onAction,
  actionLabel = "Get Started",
}) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const hour  = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const isAdmin = role === "admin";

  const gradients = isAdmin
    ? "from-[#1a237e] via-[#283593] to-[#1565c0]"
    : "from-indigo-600 via-indigo-700 to-purple-700";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${gradients} text-white mb-6`}
      style={{ animation: "pageEnter 0.4s ease-out both" }}
    >
      {/* Decorative blobs */}
      <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
      <div className="absolute -bottom-4 right-1/4 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />

      <div className="relative z-10 px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-0.5">
            {greet} 👋
          </p>
          <h2 className="text-xl font-extrabold text-white truncate">
            Welcome back, {name || "User"}!
          </h2>
          {subtitle && (
            <p className="text-white/65 text-sm mt-1 leading-relaxed">{subtitle}</p>
          )}

          {/* Stats pills */}
          {stats.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {stats.map((s) => (
                <span
                  key={s.label}
                  className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full"
                >
                  <span className="text-white/70">{s.label}:</span>
                  <span>{s.value}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* CTA */}
        {onAction && (
          <button
            onClick={onAction}
            className="shrink-0 px-5 py-2.5 bg-white text-indigo-700 font-bold text-sm rounded-xl hover:bg-indigo-50 transition shadow-lg shadow-black/10 whitespace-nowrap"
          >
            {actionLabel}
          </button>
        )}
      </div>

      {/* Dismiss button */}
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss banner"
        className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
