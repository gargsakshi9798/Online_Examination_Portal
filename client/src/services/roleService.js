import axios from "axios";

// Token is automatically attached by the Axios interceptor in AuthContext
const API = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/api/admin`;

/** Fetch full roles + permissions catalogue */
export const getRolesAndPermissions = async () => {
  const res = await axios.get(`${API}/roles`);
  return res.data;
};

/** Check if a role has a specific permission */
export const checkRolePermission = async (role, permission) => {
  const res = await axios.post(`${API}/roles/check`, { role, permission });
  return res.data;
};

/** Get logged-in user's own permissions */
export const getMyPermissions = async () => {
  const res = await axios.get(`${API}/roles/my-permissions`);
  return res.data;
};
