const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { protect, JWT_SECRET } = require("../middleware/auth");

function publicUser(user) { return { _id: user.id, id: user.id, name: user.name, email: user.email, role: user.role }; }
function tokenFor(user) { return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" }); }

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Name, valid email and password (6+ characters) are required" });
    const normalizedEmail = email.trim().toLowerCase();
    const [exists] = await pool.query("SELECT id FROM users WHERE email = ? LIMIT 1", [normalizedEmail]);
    if (exists.length) return res.status(409).json({ message: "Email is already registered" });
    const [[countRow]] = await pool.query("SELECT COUNT(*) AS total FROM users");
    const role = Number(countRow.total) === 0 ? "admin" : "employee";
    const [result] = await pool.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [name.trim(), normalizedEmail, await bcrypt.hash(password, 10), role]);
    const user = { id: result.insertId, name: name.trim(), email: normalizedEmail, role };
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [(req.body.email || "").trim().toLowerCase()]);
    const user = rows[0];
    if (!user || !user.active || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password" });
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (e) { next(e); }
});

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));
module.exports = router;
