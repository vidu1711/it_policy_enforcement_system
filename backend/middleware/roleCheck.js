/**
 * RBAC - Role Based Access Control
 * requireRole(['admin']) - only admin
 * requireRole(['admin','teamlead']) - admin or teamlead
 */
export const requireRole = (allowedRoles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
  if (allowedRoles.includes(req.user.role)) return next();
  return res.status(403).json({ message: 'Access denied - insufficient role' });
};

export const requireAdmin = (req, res, next) => requireRole(['admin'])(req, res, next);
export const requireTeamLeadOrAdmin = (req, res, next) => requireRole(['admin', 'teamlead'])(req, res, next);
