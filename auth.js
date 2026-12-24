const User = require("../models/User");

// Checks the login token on protected routes
exports.protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });

    const user = await User.findOne({ token }).select("-password");
    if (!user || !user.active) return res.status(401).json({ message: "Please log in again" });

    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
};

// Allows only certain roles, e.g. allowRoles("admin", "manager")
exports.allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role))
    return res.status(403).json({ message: "You do not have permission for this action" });
  next();
};
