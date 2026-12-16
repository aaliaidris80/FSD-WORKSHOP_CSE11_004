const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");

// Local-demo fallback only. Set JWT_SECRET in .env before any real deployment.
const JWT_SECRET = process.env.JWT_SECRET || "hrms-local-development-secret-change-before-deployment";
exports.JWT_SECRET = JWT_SECRET;

exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const decoded = jwt.verify(token, JWT_SECRET);
    const [rows] = await pool.query("SELECT id, name, email, role, active, createdAt FROM users WHERE id = ? LIMIT 1", [decoded.id]);
    const user = rows[0];
    if (!user || !user.active) return res.status(401).json({ message: "Account unavailable" });
    user._id = user.id;
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

exports.allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission for this action" });
  next();
};
