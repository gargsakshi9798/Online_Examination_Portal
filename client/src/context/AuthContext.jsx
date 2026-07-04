import { createContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

export const AuthContext = createContext();

// ── Attach token SYNCHRONOUSLY at module load ─────────────────────────────
// This runs before any component mounts, so API calls on page refresh
// always have the Authorization header from the very first request.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

function AuthProvider({ children }) {
  // Restore user from localStorage on page refresh
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  }, []);

  // ── Axios global interceptor: auto-logout on 401 (expired / invalid token) ──
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const status  = error?.response?.status;
        const message = error?.response?.data?.message || "";

        // Expired or invalid session — force logout so the user re-authenticates
        if (
          status === 401 &&
          (message.toLowerCase().includes("expired") ||
            message.toLowerCase().includes("invalid token") ||
            message.toLowerCase().includes("authentication failed"))
        ) {
          logout();
          // Only redirect if we're not already on the login page
          if (!window.location.pathname.includes("/login")) {
            window.location.href = "/";
          }
        }

        return Promise.reject(error);
      }
    );

    // Cleanup on unmount
    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
