import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";

import { ThemeProvider } from "./context/ThemeContext";
import ScrollToTop from "./components/ui/ScrollToTop";

import Login from "./pages/auth/Login";
import ProtectedRoute from "./components/common/ProtectedRoute";
import NotFound from "./pages/NotFound";

// ==============================
// Student Pages
// ==============================
import StudentDashboard from "./pages/student/StudentDashboard";
import Profile from "./pages/student/Profile";
import Instructions from "./pages/student/Instructions";
import BrowserCheck from "./pages/student/BroswerCheck";
import Quiz from "./pages/student/Quiz";
import Result from "./pages/student/Result";
import ExamHistory from "./pages/student/ExamHistory";
import ScoreAnalyzer from "./pages/student/ScoreAnalyzer";
import Certificate from "./pages/student/Certificate";
import About from "./pages/student/About";

// ==============================
// Admin Pages
// ==============================
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageQuestions from "./pages/admin/ManageQuestions";
import ResultsManagement from "./pages/admin/ResultsManagement";
import Analytics from "./pages/admin/Analytics";
import RolePermissions from "./pages/admin/RolePermissions";
import ActivityManagement from "./pages/admin/ActivityManagement";
import CameraMonitor from "./pages/admin/CameraMonitor";
import ChangePassword from "./pages/admin/ChangePassword";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSettings from "./pages/admin/AdminSettings";
import ForgotPasswordRequests from "./pages/admin/ForgotPasswordRequests";

// ==============================
// Public Route
// Prevent logged-in users from
// opening Login page again
// ==============================
function PublicRoute({ children }) {
  const token = localStorage.getItem("token");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }

  if (token && user) {
    // Also verify token is not expired before redirecting
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return children;
      }
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return children;
    }

    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "student") {
      return <Navigate to="/student/dashboard" replace />;
    }
  }

  return children;
}

// ==============================
// Inner app — needs to be inside BrowserRouter for useLocation
// ==============================
function AppRoutes() {
  return (
    <>
      <Routes>

        {/* ================= Login ================= */}
        <Route path="/" element={<PublicRoute><Login /></PublicRoute>} />

        {/* ================= Student ================= */}
        <Route path="/student/dashboard"      element={<ProtectedRoute allowedRole="student"><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/profile"        element={<ProtectedRoute allowedRole="student"><Profile /></ProtectedRoute>} />
        <Route path="/student/exam-instructions" element={<ProtectedRoute allowedRole="student"><Instructions /></ProtectedRoute>} />
        <Route path="/student/browser-check"  element={<ProtectedRoute allowedRole="student"><BrowserCheck /></ProtectedRoute>} />
        <Route path="/student/quiz"           element={<ProtectedRoute allowedRole="student"><Quiz /></ProtectedRoute>} />
        <Route path="/student/result"         element={<ProtectedRoute allowedRole="student"><Result /></ProtectedRoute>} />
        <Route path="/student/history"        element={<ProtectedRoute allowedRole="student"><ExamHistory /></ProtectedRoute>} />
        <Route path="/student/score-analyzer" element={<ProtectedRoute allowedRole="student"><ScoreAnalyzer /></ProtectedRoute>} />
        <Route path="/student/certificate"    element={<ProtectedRoute allowedRole="student"><Certificate /></ProtectedRoute>} />
        <Route path="/student/about"          element={<ProtectedRoute allowedRole="student"><About /></ProtectedRoute>} />

        {/* ================= Admin ================= */}
        <Route path="/admin/dashboard"        element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students"         element={<ProtectedRoute allowedRole="admin"><ManageStudents /></ProtectedRoute>} />
        <Route path="/admin/questions"        element={<ProtectedRoute allowedRole="admin"><ManageQuestions /></ProtectedRoute>} />
        <Route path="/admin/results"          element={<ProtectedRoute allowedRole="admin"><ResultsManagement /></ProtectedRoute>} />
        <Route path="/admin/analytics"        element={<ProtectedRoute allowedRole="admin"><Analytics /></ProtectedRoute>} />
        <Route path="/admin/roles"            element={<ProtectedRoute allowedRole="admin"><RolePermissions /></ProtectedRoute>} />
        <Route path="/admin/activity"         element={<ProtectedRoute allowedRole="admin"><ActivityManagement /></ProtectedRoute>} />
        <Route path="/admin/camera-monitor"   element={<ProtectedRoute allowedRole="admin"><CameraMonitor /></ProtectedRoute>} />
        <Route path="/admin/change-password"  element={<ProtectedRoute allowedRole="admin"><ChangePassword /></ProtectedRoute>} />
        <Route path="/admin/profile"          element={<ProtectedRoute allowedRole="admin"><AdminProfile /></ProtectedRoute>} />
        <Route path="/admin/settings"         element={<ProtectedRoute allowedRole="admin"><AdminSettings /></ProtectedRoute>} />
        <Route path="/admin/forgot-requests"  element={<ProtectedRoute allowedRole="admin"><ForgotPasswordRequests /></ProtectedRoute>} />

        {/* ================= 404 ================= */}
        <Route path="*" element={<NotFound />} />

      </Routes>

      {/* Global scroll-to-top button — rendered outside layouts */}
      <ScrollToTop />
    </>
  );
}

// ==============================
// App
// ==============================
function App() {

  // Session Persistence
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp * 1000 < Date.now()) {
          localStorage.clear();
          window.location.href = "/";
        }
      } catch {
        localStorage.clear();
      }
    }
  }, []);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;