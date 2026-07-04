const { PERMISSIONS, ROLE_PERMISSIONS, hasPermission } = require("../config/permissions");

/**
 * GET /api/admin/roles
 * Returns full roles + permissions matrix
 */
const getRolesAndPermissions = (req, res) => {
  try {
    // Build a structured response: list of roles with their permissions
    const roles = Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => ({
      role,
      label: role.charAt(0).toUpperCase() + role.slice(1),
      permissions: perms,
      totalPermissions: perms.length,
    }));

    // Build permission catalogue grouped by category
    const catalogue = {};
    Object.entries(PERMISSIONS).forEach(([key, val]) => {
      if (!catalogue[val.category]) catalogue[val.category] = [];
      catalogue[val.category].push({ key, label: val.label });
    });

    res.status(200).json({
      roles,
      catalogue,         // { "Dashboard": [{key, label}, ...], ... }
      allPermissions: PERMISSIONS,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/admin/roles/check
 * Body: { role, permission }
 * Check if a role has a permission
 */
const checkPermission = (req, res) => {
  try {
    const { role, permission } = req.body;
    if (!role || !permission) {
      return res.status(400).json({ message: "role and permission are required" });
    }
    const allowed = hasPermission(role, permission);
    res.status(200).json({ role, permission, allowed });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/admin/roles/my-permissions
 * Returns the permissions of the logged-in user's role
 */
const getMyPermissions = (req, res) => {
  try {
    const role = req.user?.role;
    if (!role) return res.status(401).json({ message: "Unauthorized" });

    const perms = ROLE_PERMISSIONS[role] || [];
    res.status(200).json({ role, permissions: perms });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getRolesAndPermissions, checkPermission, getMyPermissions };
