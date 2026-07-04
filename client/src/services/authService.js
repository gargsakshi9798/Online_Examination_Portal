import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/auth`;

export const loginUser = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData);
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const forgotPassword = async (formData) => {
  const response = await axios.post(`${API_URL}/forgot-password`, formData);
  return response.data;
};
