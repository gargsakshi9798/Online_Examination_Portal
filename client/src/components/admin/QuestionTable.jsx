/**
 * QuestionTable — Standalone reusable table component for displaying questions.
 * Used wherever a quick list of questions needs to be shown outside ManageQuestions page.
 */

const DIFF_STYLE = {
  Easy:   "bg-emerald-100 text-emerald-700 border-emerald-200",
  Medium: "bg-yellow-100  text-yellow-700  border-yellow-200",
  Hard:   "bg-red-100     text-red-600     border-red-200",
};
const DIFF_DOT = {
  Easy:   "bg-emerald-500",
  Medium: "bg-yellow-500",
  Hard:   "bg-red-500",
};

/**
 * @param {Object}   props
 * @param {Array}    props.questions   - Array of question objects
 * @param {Function} props.onEdit      - Called with question when Edit is clicked
 * @param {Function} props.onDelete    - Called with question when Delete is clicked
 * @param {boolean}  props.loading     - Show skeleton when true
 */
function QuestionTable({ questions = [], onEdit, onDelete, loading = false }) {
  if (loading) {
    return (
      <div className="admin-table-wrapper">
        <div className="p-6 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 shimmer rounded-xl" style={{ animationDelay: `${i * 0.07}s` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="admin-table-wrapper">
        <div className="p-12 text-center">
          <p className="text-3xl mb-3">📝</p>
          <p className="text-slate-600 dark:text-slate-300 font-semibold">No questions yet</p>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Add questions using the button above.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-table-wrapper">
      {/* ── Desktop Table ── */}
      <div className="admin-table-scroll hidden sm:block">
        <table className="admin-table header-blue">
          <thead>
            <tr>
              <th className="w-10">#</th>
              <th>Question</th>
              <th className="tbl-col-hide-md">Category</th>
              <th className="tbl-col-hide-md">Difficulty</th>
              <th className="tbl-col-hide-sm">Subject</th>
              {(onEdit || onDelete) && <th className="text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {questions.map((q, idx) => {
              const diff = q.difficulty || "Medium";
              return (
                <tr key={q._id || idx}>
                  <td className="text-slate-400 text-xs w-10">{idx + 1}</td>

                  {/* Question text */}
                  <td>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
                      {q.question}
                    </p>
                    <p className="sm:hidden text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                      ✓ {q.correctAnswer}
                    </p>
                  </td>

                  {/* Category */}
                  <td className="tbl-col-hide-md">
                    <span className="tbl-badge bg-purple-50 text-purple-700 border border-purple-100 text-[11px]">
                      {q.category || "General"}
                    </span>
                  </td>

                  {/* Difficulty */}
                  <td className="tbl-col-hide-md">
                    <span className={`tbl-badge border text-[11px] ${DIFF_STYLE[diff]}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${DIFF_DOT[diff]}`} />
                      {diff}
                    </span>
                  </td>

                  {/* Subject */}
                  <td className="tbl-col-hide-sm">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{q.subject || "—"}</span>
                  </td>

                  {/* Actions */}
                  {(onEdit || onDelete) && (
                    <td>
                      <div className="flex items-center justify-center gap-1.5">
                        {onEdit && (
                          <button onClick={() => onEdit(q)} title="Edit" className="tbl-btn-edit">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                        )}
                        {onDelete && (
                          <button onClick={() => onDelete(q)} title="Delete" className="tbl-btn-delete">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-700">
        {questions.map((q, idx) => {
          const diff = q.difficulty || "Medium";
          return (
            <div key={q._id || idx} className="p-4 hover:bg-blue-50/30 dark:hover:bg-slate-700/40 transition-colors">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium w-5 shrink-0 mt-0.5">{idx + 1}.</span>
                <p className="text-sm text-slate-800 dark:text-slate-100 font-medium leading-snug flex-1">{q.question}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                <span className={`tbl-badge border text-[10px] ${DIFF_STYLE[diff]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${DIFF_DOT[diff]}`} />
                  {diff}
                </span>
                <span className="tbl-badge bg-purple-50 text-purple-700 border border-purple-100 text-[10px]">
                  {q.category || "General"}
                </span>
                {q.subject && (
                  <span className="tbl-badge bg-slate-50 text-slate-500 border border-slate-200 text-[10px]">
                    {q.subject}
                  </span>
                )}
              </div>
              {(onEdit || onDelete) && (
                <div className="flex gap-2">
                  {onEdit && <button onClick={() => onEdit(q)} className="tbl-btn-edit"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg></button>}
                  {onDelete && <button onClick={() => onDelete(q)} className="tbl-btn-delete"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></button>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="admin-table-footer">
        <span>Total: <strong className="text-slate-700 dark:text-slate-200">{questions.length}</strong> questions</span>
      </div>
    </div>
  );
}

export default QuestionTable;
