/**
 * Empty state screens — shown when a list/table has no data.
 *
 * Usage:
 *   <EmptyState
 *     icon="👤"
 *     title="No students found"
 *     description="Try adjusting your filters or add a new student."
 *     action={{ label: "Add Student", onClick: openAdd }}
 *   />
 *
 * Preset variants:
 *   <EmptyState variant="search" />
 *   <EmptyState variant="students" />
 *   <EmptyState variant="questions" />
 *   <EmptyState variant="results" />
 *   <EmptyState variant="activity" />
 *   <EmptyState variant="notifications" />
 */

const PRESETS = {
  search: {
    emoji: "🔍",
    title: "No results found",
    description: "Try different keywords or clear your filters.",
  },
  students: {
    emoji: "👥",
    title: "No students yet",
    description: "Add your first student to get started.",
  },
  questions: {
    emoji: "📝",
    title: "No questions yet",
    description: "Add questions manually or upload a JSON file.",
  },
  results: {
    emoji: "📊",
    title: "No results yet",
    description: "Results will appear after students complete exams.",
  },
  activity: {
    emoji: "📋",
    title: "No activity logged",
    description: "Exam sessions and violations will appear here.",
  },
  notifications: {
    emoji: "🔔",
    title: "No notifications",
    description: "You're all caught up!",
  },
  error: {
    emoji: "⚠️",
    title: "Something went wrong",
    description: "Failed to load data. Please try again.",
  },
};

export function EmptyState({
  variant,
  icon,
  title,
  description,
  action,
  secondaryAction,
  compact = false,
}) {
  const preset  = PRESETS[variant] || {};
  const emoji   = icon        || preset.emoji       || "📭";
  const heading = title       || preset.title       || "Nothing here";
  const desc    = description || preset.description || "";

  return (
    <div className={`flex flex-col items-center justify-center text-center animate-fade-in ${compact ? "py-8 px-4" : "py-16 px-6"}`}>
      {/* Emoji / icon */}
      <div className={`${compact ? "text-4xl mb-3" : "text-5xl mb-4"} select-none`}>{emoji}</div>

      <p className={`font-semibold text-gray-600 dark:text-slate-300 ${compact ? "text-sm" : "text-base"} mb-1`}>{heading}</p>
      {desc && (
        <p className={`text-gray-400 dark:text-slate-500 ${compact ? "text-xs" : "text-sm"} max-w-xs leading-relaxed`}>{desc}</p>
      )}
      {(action || secondaryAction) && (
        <div className="flex flex-wrap gap-3 justify-center mt-5">
          {action && (
            <button onClick={action.onClick}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition shadow-sm shadow-blue-200">
              {action.icon && <span>{action.icon}</span>}
              {action.label}
            </button>
          )}
          {secondaryAction && (
            <button onClick={secondaryAction.onClick}
              className="flex items-center gap-2 border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 text-sm font-medium px-5 py-2.5 rounded-xl transition">
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
