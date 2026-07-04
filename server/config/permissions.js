/**
 * Central Permissions Registry
 * Define all permissions and which roles have them.
 * This is the single source of truth for access control.
 */

const PERMISSIONS = {
  // ── Dashboard ──────────────────────────────────────────
  VIEW_ADMIN_DASHBOARD:    { label: "View Admin Dashboard",    category: "Dashboard"  },
  VIEW_STUDENT_DASHBOARD:  { label: "View Student Dashboard",  category: "Dashboard"  },

  // ── Student Management ──────────────────────────────────
  VIEW_STUDENTS:           { label: "View Students",           category: "Students"   },
  CREATE_STUDENT:          { label: "Create Student",          category: "Students"   },
  EDIT_STUDENT:            { label: "Edit Student",            category: "Students"   },
  DELETE_STUDENT:          { label: "Delete Student",          category: "Students"   },
  TOGGLE_STUDENT_STATUS:   { label: "Activate / Deactivate Student", category: "Students" },

  // ── Question Management ─────────────────────────────────
  VIEW_QUESTIONS:          { label: "View Questions",          category: "Questions"  },
  CREATE_QUESTION:         { label: "Create Question",         category: "Questions"  },
  EDIT_QUESTION:           { label: "Edit Question",           category: "Questions"  },
  DELETE_QUESTION:         { label: "Delete Question",         category: "Questions"  },
  BULK_UPLOAD_QUESTIONS:   { label: "Bulk Upload Questions",   category: "Questions"  },

  // ── Exam ────────────────────────────────────────────────
  TAKE_EXAM:               { label: "Take Exam",               category: "Exam"       },
  SUBMIT_EXAM:             { label: "Submit Exam",             category: "Exam"       },
  VIEW_OWN_RESULTS:        { label: "View Own Results",        category: "Exam"       },

  // ── Results ─────────────────────────────────────────────
  VIEW_ALL_RESULTS:        { label: "View All Results",        category: "Results"    },
  EXPORT_RESULTS:          { label: "Export Results",          category: "Results"    },

  // ── Analytics ───────────────────────────────────────────
  VIEW_ANALYTICS:          { label: "View Analytics",          category: "Analytics"  },

  // ── Proctoring ──────────────────────────────────────────
  VIEW_ACTIVITY_LOGS:      { label: "View Activity Logs",      category: "Proctoring" },
  DELETE_ACTIVITY_LOGS:    { label: "Delete Activity Logs",    category: "Proctoring" },
  VIEW_CAMERA_MONITOR:     { label: "View Camera Monitor",     category: "Proctoring" },

  // ── Password Requests ───────────────────────────────────
  VIEW_FORGOT_REQUESTS:    { label: "View Password Requests",  category: "Requests"   },
  MANAGE_FORGOT_REQUESTS:  { label: "Approve / Reject Password Requests", category: "Requests" },
  DELETE_FORGOT_REQUESTS:  { label: "Delete Password Requests", category: "Requests"  },

  // ── System ──────────────────────────────────────────────
  VIEW_ROLES_PERMISSIONS:  { label: "View Roles & Permissions", category: "System"   },
  VIEW_SETTINGS:           { label: "View Settings",           category: "System"    },

  // ── Profile ─────────────────────────────────────────────
  EDIT_OWN_PROFILE:        { label: "Edit Own Profile",        category: "Profile"    },
  EDIT_ADMIN_PROFILE:      { label: "Edit Admin Profile",      category: "Profile"    },
  VIEW_OWN_HISTORY:        { label: "View Own History",        category: "Profile"    },
  VIEW_SCORE_ANALYZER:     { label: "View Score Analyzer",     category: "Profile"    },
  DOWNLOAD_CERTIFICATE:    { label: "Download Certificate",    category: "Profile"    },
};

// Role → permissions mapping
const ROLE_PERMISSIONS = {
  admin: [
    // Dashboard
    "VIEW_ADMIN_DASHBOARD",
    // Students
    "VIEW_STUDENTS", "CREATE_STUDENT", "EDIT_STUDENT", "DELETE_STUDENT", "TOGGLE_STUDENT_STATUS",
    // Questions
    "VIEW_QUESTIONS", "CREATE_QUESTION", "EDIT_QUESTION", "DELETE_QUESTION", "BULK_UPLOAD_QUESTIONS",
    // Results
    "VIEW_ALL_RESULTS", "EXPORT_RESULTS",
    // Analytics
    "VIEW_ANALYTICS",
    // Proctoring
    "VIEW_ACTIVITY_LOGS", "DELETE_ACTIVITY_LOGS", "VIEW_CAMERA_MONITOR",
    // Password Requests
    "VIEW_FORGOT_REQUESTS", "MANAGE_FORGOT_REQUESTS", "DELETE_FORGOT_REQUESTS",
    // System
    "VIEW_ROLES_PERMISSIONS", "VIEW_SETTINGS",
    // Profile
    "EDIT_ADMIN_PROFILE",
  ],
  student: [
    // Dashboard
    "VIEW_STUDENT_DASHBOARD",
    // Exam
    "TAKE_EXAM", "SUBMIT_EXAM", "VIEW_OWN_RESULTS",
    // Profile
    "EDIT_OWN_PROFILE", "VIEW_OWN_HISTORY", "VIEW_SCORE_ANALYZER", "DOWNLOAD_CERTIFICATE",
  ],
};

/**
 * Check if a role has a specific permission
 */
const hasPermission = (role, permission) => {
  return (ROLE_PERMISSIONS[role] || []).includes(permission);
};

module.exports = { PERMISSIONS, ROLE_PERMISSIONS, hasPermission };
