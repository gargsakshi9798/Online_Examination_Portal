import { useEffect, useState } from "react";
import AdminLayout from "../../components/common/AdminLayout";
import { getRolesAndPermissions, checkRolePermission } from "../../services/roleService";

/* ── small helpers ─────────────────────────────────────────────── */
const ROLE_META = {
  admin: {
    color:  "indigo",
    badge:  "bg-indigo-100 text-indigo-700 border-indigo-200",
    ring:   "ring-indigo-300",
    dot:    "bg-indigo-500",
    header: "from-indigo-600 to-violet-600",
    light:  "bg-indigo-50",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  student: {
    color:  "emerald",
    badge:  "bg-emerald-100 text-emerald-700 border-emerald-200",
    ring:   "ring-emerald-300",
    dot:    "bg-emerald-500",
    header: "from-emerald-500 to-teal-500",
    light:  "bg-emerald-50",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0112 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
  },
};

const CATEGORY_ICONS = {
  Dashboard:  "🏠",
  Students:   "👥",
  Questions:  "📝",
  Exam:       "📋",
  Results:    "📊",
  Analytics:  "📈",
  Proctoring: "🎥",
  Requests:   "🔑",
  System:     "⚙️",
  Profile:    "👤",
};

/* ── Permission Badge ─────────────────────────────────────────── */
function PermBadge({ granted }) {
  return granted ? (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
      Granted
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
      Denied
    </span>
  );
}

/* ── Check Tool ───────────────────────────────────────────────── */
function CheckTool({ catalogue }) {
  const [checkRole, setCheckRole]   = useState("admin");
  const [checkPerm, setCheckPerm]   = useState("");
  const [result, setResult]         = useState(null);
  const [checking, setChecking]     = useState(false);

  const allPerms = Object.values(catalogue).flat();

  const handleCheck = async () => {
    if (!checkPerm) return;
    setChecking(true);
    setResult(null);
    try {
      const data = await checkRolePermission(checkRole, checkPerm);
      setResult(data);
    } catch {
      setResult({ error: "Failed to check permission." });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Permission Checker</p>
          <p className="text-xs text-slate-400">Test if a role has a specific permission</p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Role selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role</label>
            <select
              value={checkRole}
              onChange={(e) => { setCheckRole(e.target.value); setResult(null); }}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50"
            >
              <option value="admin">Admin</option>
              <option value="student">Student</option>
            </select>
          </div>

          {/* Permission selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Permission</label>
            <select
              value={checkPerm}
              onChange={(e) => { setCheckPerm(e.target.value); setResult(null); }}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50"
            >
              <option value="">-- Select permission --</option>
              {Object.entries(catalogue).map(([cat, perms]) => (
                <optgroup key={cat} label={cat}>
                  {perms.map((p) => (
                    <option key={p.key} value={p.key}>{p.label}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleCheck}
          disabled={!checkPerm || checking}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {checking ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
          Check Permission
        </button>

        {/* Result */}
        {result && !result.error && (
          <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border ${
            result.allowed
              ? "bg-emerald-50 border-emerald-200"
              : "bg-red-50 border-red-200"
          }`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              result.allowed ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"
            }`}>
              {result.allowed ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div>
              <p className={`text-sm font-semibold ${result.allowed ? "text-emerald-700" : "text-red-600"}`}>
                {result.allowed ? "Access Granted" : "Access Denied"}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Role <span className="font-semibold">{result.role}</span> {result.allowed ? "has" : "does not have"}{" "}
                permission <span className="font-semibold">{result.permission}</span>
              </p>
            </div>
          </div>
        )}
        {result?.error && (
          <p className="text-red-500 text-sm text-center">{result.error}</p>
        )}
      </div>
    </div>
  );
}

/* ══ Main Page ══════════════════════════════════════════════════ */
function RolePermissions() {
  const [data, setData]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [activeRole, setActiveRole] = useState("admin");
  const [activeTab, setActiveTab]   = useState("matrix"); // matrix | detail | checker

  useEffect(() => {
    getRolesAndPermissions()
      .then(setData)
      .catch(() => setError("Failed to load roles and permissions."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-72 gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading permissions...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-72 gap-3">
          <p className="text-red-500">{error}</p>
        </div>
      </AdminLayout>
    );
  }

  const { roles, catalogue } = data;
  const allPermKeys = Object.values(catalogue).flat().map((p) => p.key);
  const currentRole = roles.find((r) => r.role === activeRole);
  const meta = ROLE_META[activeRole] || ROLE_META.admin;

  return (
    <AdminLayout>
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Role & Permission Management</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            View and audit access control for each role in the system
          </p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2">
          <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-amber-700 text-xs font-medium">Read-only view. Edit permissions in server config.</p>
        </div>
      </div>

      {/* ── Role Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {roles.map((r) => {
          const m = ROLE_META[r.role] || ROLE_META.admin;
          const isActive = activeRole === r.role;
          return (
            <button
              key={r.role}
              onClick={() => setActiveRole(r.role)}
              className={`text-left rounded-2xl border-2 p-5 transition-all duration-200 ${
                isActive
                  ? `border-transparent ring-2 ${m.ring} shadow-md`
                  : "border-slate-200 hover:border-slate-300 shadow-sm"
              } bg-white`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.header} text-white flex items-center justify-center shadow-sm`}>
                  {m.icon}
                </div>
                {isActive && (
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${m.badge}`}>
                    Selected
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-slate-800 capitalize">{r.role}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {r.totalPermissions} permissions granted
              </p>
              {/* Mini permission bar */}
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full bg-gradient-to-r ${m.header}`}
                  style={{ width: `${(r.totalPermissions / allPermKeys.length) * 100}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                {Math.round((r.totalPermissions / allPermKeys.length) * 100)}% of all permissions
              </p>
            </button>
          );
        })}
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl w-fit">
        {[
          { key: "matrix",  label: "Permission Matrix" },
          { key: "detail",  label: "Role Detail"       },
          { key: "checker", label: "Access Checker"    },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ════ TAB: PERMISSION MATRIX ════ */}
      {activeTab === "matrix" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <p className="text-sm font-bold text-slate-800">Full Permission Matrix</p>
            <p className="text-xs text-slate-400 mt-0.5">All permissions across both roles</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-64">
                    Permission
                  </th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Category
                  </th>
                  {roles.map((r) => {
                    const m = ROLE_META[r.role] || ROLE_META.admin;
                    return (
                      <th key={r.role} className="px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-wider">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className={`w-2 h-2 rounded-full ${m.dot}`} />
                          <span className="text-slate-600 capitalize">{r.role}</span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {Object.entries(catalogue).map(([category, perms]) => (
                  perms.map((perm, idx) => (
                    <tr key={perm.key} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 font-medium text-slate-700 text-xs">
                        {idx === 0 && (
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">
                            {CATEGORY_ICONS[category]} {category}
                          </span>
                        )}
                        {perm.label}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {CATEGORY_ICONS[category]}
                        </span>
                      </td>
                      {roles.map((r) => (
                        <td key={r.role} className="px-5 py-3 text-center">
                          <PermBadge granted={r.permissions.includes(perm.key)} />
                        </td>
                      ))}
                    </tr>
                  ))
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════ TAB: ROLE DETAIL ════ */}
      {activeTab === "detail" && currentRole && (
        <div className="space-y-4">
          {/* Role Header */}
          <div className={`rounded-2xl bg-gradient-to-r ${meta.header} p-6 text-white shadow-lg`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  {meta.icon}
                </div>
                <div>
                  <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Role</p>
                  <h3 className="text-2xl font-extrabold capitalize">{currentRole.role}</h3>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-extrabold">{currentRole.totalPermissions}</p>
                <p className="text-white/70 text-xs mt-0.5">Permissions</p>
              </div>
            </div>
          </div>

          {/* Permissions grouped by category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(catalogue).map(([category, perms]) => {
              const grantedInCat = perms.filter((p) => currentRole.permissions.includes(p.key));
              const hasAny = grantedInCat.length > 0;
              return (
                <div key={category} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${hasAny ? "border-slate-200" : "border-dashed border-slate-200 opacity-60"}`}>
                  <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{CATEGORY_ICONS[category]}</span>
                      <p className="text-sm font-bold text-slate-700">{category}</p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      hasAny ? `${meta.badge} border` : "bg-slate-100 text-slate-400"
                    }`}>
                      {grantedInCat.length}/{perms.length}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    {perms.map((perm) => {
                      const granted = currentRole.permissions.includes(perm.key);
                      return (
                        <div key={perm.key} className={`flex items-center justify-between p-2.5 rounded-xl ${
                          granted ? meta.light : "bg-slate-50"
                        }`}>
                          <div className="flex items-center gap-2.5">
                            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${granted ? meta.dot : "bg-slate-300"}`} />
                            <span className={`text-xs font-medium ${granted ? "text-slate-700" : "text-slate-400"}`}>
                              {perm.label}
                            </span>
                          </div>
                          <PermBadge granted={granted} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════ TAB: ACCESS CHECKER ════ */}
      {activeTab === "checker" && (
        <div className="max-w-xl">
          <CheckTool catalogue={catalogue} />

          {/* Quick reference */}
          <div className="mt-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <p className="text-sm font-bold text-slate-800">Quick Reference</p>
              <p className="text-xs text-slate-400 mt-0.5">Snapshot of each role's access</p>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {roles.map((r) => {
                const m = ROLE_META[r.role] || ROLE_META.admin;
                return (
                  <div key={r.role} className={`rounded-xl p-4 ${m.light} border border-slate-200`}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${m.header} text-white flex items-center justify-center`}>
                        {m.icon}
                      </div>
                      <p className="text-sm font-bold text-slate-700 capitalize">{r.role}</p>
                    </div>
                    <div className="space-y-1">
                      {r.permissions.slice(0, 5).map((perm) => (
                        <div key={perm} className="flex items-center gap-1.5">
                          <svg className="w-3 h-3 text-emerald-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-[11px] text-slate-600">{perm.replace(/_/g, " ")}</span>
                        </div>
                      ))}
                      {r.permissions.length > 5 && (
                        <p className="text-[11px] text-slate-400 pl-4">+{r.permissions.length - 5} more...</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default RolePermissions;
