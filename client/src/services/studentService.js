import axios from "axios";

// Token is automatically attached by the Axios interceptor in AuthContext
const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/student`;

// Profile
export const getStudentProfile = async () => {
  const response = await axios.get(`${API}/profile`);
  return response.data;
};

export const updateStudentProfile = async (profileData) => {
  const response = await axios.put(`${API}/profile`, profileData, {
    maxBodyLength:    15 * 1024 * 1024, // 15 MB — handles large base64 photos
    maxContentLength: 15 * 1024 * 1024,
  });
  return response.data;
};

// Quiz
export const getQuizQuestions = async () => {
  const response = await axios.get(`${API}/quiz`);
  return response.data;
};

export const submitQuiz = async (answers, timeTaken = 0) => {
  const response = await axios.post(`${API}/submit`, { answers, timeTaken });
  return response.data;
};

// Exam History
export const getExamHistory = async () => {
  const response = await axios.get(`${API}/history`);
  return response.data;
};

// Activity / Proctoring — log a single violation event
export const logViolation = async (examSessionId, violationType, detail = "") => {
  try {
    // Fire-and-forget: don't block exam if this fails
    await axios.post(`${API}/log-violation`, { examSessionId, violationType, detail });
  } catch (error) {
    // Silently ignore — proctoring log failure must NOT disrupt exam
    console.warn("Violation log failed (non-critical):", error.message);
  }
};
