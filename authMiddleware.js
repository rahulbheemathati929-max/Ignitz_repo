// authMiddleware.js — Verifies the JWT token sent by the frontend/app
// on every protected request. Blocks access if missing or invalid.
// Also exports requireRole() to restrict routes by user role.

const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"]; // expects: "Bearer <token>"
  if (!authHeader) return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Invalid token format" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: "Token expired or invalid" });
    req.user = decoded; // { id, user_id, role }
    next();
  });
}

// requireRole(["Admin","HR"]) — use AFTER verifyToken on any route
// that should be restricted to specific roles.
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "You don't have permission to do this" });
    }
    next();
  };
}

module.exports = verifyToken;
module.exports.requireRole = requireRole;
