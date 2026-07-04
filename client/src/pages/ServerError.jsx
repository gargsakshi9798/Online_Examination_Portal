import { useNavigate } from "react-router-dom";

export default function ServerError({ message }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 px-4">
      <div className="text-center max-w-md">
        {/* 500 with red glow */}
        <div className="relative mb-6 select-none">
          <p
            className="text-[9rem] font-black leading-none text-transparent"
            style={{
              WebkitTextStroke: "3px",
              WebkitTextStrokeColor: "rgba(239,68,68,0.2)",
              animation: "pageEnter 0.5s ease-out both",
            }}
          >
            500
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center shadow-lg shadow-red-100 dark:shadow-red-900/40">
              <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
          Internal Server Error
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-3">
          Something went wrong on our end. Our team has been notified.
          Please try again in a moment.
        </p>
        {message && (
          <div className="mb-6 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-600 dark:text-red-400 font-mono text-left break-all">
            {message}
          </div>
        )}

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition shadow-md shadow-red-200 dark:shadow-red-900/40"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retry
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Go Back
          </button>
        </div>

        <p className="mt-10 text-xs text-slate-400 dark:text-slate-600">
          WisdomQuantums Exam Portal · Error 500
        </p>
      </div>
    </div>
  );
}
