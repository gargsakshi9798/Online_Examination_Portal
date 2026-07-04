import axios from "axios";

// Token is automatically attached by the Axios interceptor in AuthContext
const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/admin`;

// Dashboard
export const getDashboardStats = async () => {
  const response = await axios.get(`${API}/dashboard-stats`);
  return response.data;
};

// Students
export const getAllStudents = async () => {
  const response = await axios.get(`${API}/students`);
  return response.data;
};

export const addStudent = async (studentData) => {
  const response = await axios.post(`${API}/students`, studentData);
  return response.data;
};

export const updateStudent = async (id, studentData) => {
  const response = await axios.put(`${API}/students/${id}`, studentData);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await axios.delete(`${API}/students/${id}`);
  return response.data;
};

export const getStudentById = async (id) => {
  const response = await axios.get(`${API}/students/${id}`);
  return response.data;
};

export const getStudentExamHistory = async (id) => {
  const response = await axios.get(`${API}/students/${id}/results`);
  return response.data;
};

export const toggleStudentStatus = async (id) => {
  const response = await axios.patch(`${API}/students/${id}/toggle-status`);
  return response.data;
};

// Questions
export const getAllQuestions = async () => {
  const response = await axios.get(`${API}/questions`);
  return response.data;
};

export const addQuestion = async (questionData) => {
  const response = await axios.post(`${API}/questions`, questionData);
  return response.data;
};

export const updateQuestion = async (id, questionData) => {
  const response = await axios.put(`${API}/questions/${id}`, questionData);
  return response.data;
};

export const deleteQuestion = async (id) => {
  const response = await axios.delete(`${API}/questions/${id}`);
  return response.data;
};

export const bulkUploadQuestions = async (questions) => {
  const response = await axios.post(`${API}/questions/bulk-upload`, { questions });
  return response.data;
};

// Results
export const getAllResults = async () => {
  const response = await axios.get(`${API}/results`);
  return response.data;
};

// ── Activity / Proctoring Logs ────────────────────────────────────────────────
export const getAllActivityLogs = async () => {
  const response = await axios.get(`${API}/activity-logs`);
  return response.data;
};

export const getActivitySummary = async () => {
  const response = await axios.get(`${API}/activity-logs/stats/summary`);
  return response.data;
};

export const getStudentActivityLogs = async (userId) => {
  const response = await axios.get(`${API}/activity-logs/${userId}`);
  return response.data;
};

export const deleteActivityLog = async (id) => {
  const response = await axios.delete(`${API}/activity-logs/${id}`);
  return response.data;
};

// Change admin password (DOB)
export const changeAdminPassword = async ({ currentDob, newDob }) => {
  const response = await axios.put(`${API}/change-password`, { currentDob, newDob });
  return response.data;
};

// ── Admin Profile ─────────────────────────────────────────────────────────────
export const getAdminProfile = async () => {
  const response = await axios.get(`${API}/profile`);
  return response.data;
};

export const updateAdminProfile = async (profileData) => {
  const response = await axios.put(`${API}/profile`, profileData, {
    maxBodyLength:    15 * 1024 * 1024,
    maxContentLength: 15 * 1024 * 1024,
  });
  return response.data;
};

// ── Forgot Password Requests ──────────────────────────────────────────────────
export const getAllForgotRequests = async () => {
  const response = await axios.get(`${API}/forgot-requests`);
  return response.data;
};

export const updateForgotRequestStatus = async (id, { status, adminNote }) => {
  const response = await axios.put(`${API}/forgot-requests/${id}`, { status, adminNote });
  return response.data;
};

export const deleteForgotRequest = async (id) => {
  const response = await axios.delete(`${API}/forgot-requests/${id}`);
  return response.data;
};
