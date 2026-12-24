const router = require("express").Router();
const bcrypt = require("bcryptjs");
const crypto = require("crypto"); // built into Node, nothing to install
const User = require("../models/User");
const { protect } = require("../middleware/auth");

function publicUser(user) {
  return { _id: user._id, id: user._id, name: user.name, email: user.email, role: user.role };
}

// Makes a new random token and saves it on the user
async function newToken(user) {
  user.token = crypto.randomBytes(32).toString("hex");
  await user.save();
  return user.token;
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Name, valid email and password (6+ characters) are required" });

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail }))
      return res.status(409).json({ message: "Email is already registered" });

    const role = (await User.countDocuments()) === 0 ? "admin" : "employee";
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role
    });
    res.status(201).json({ token: await newToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
});

router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").trim().toLowerCase() });
    if (!user || !user.active || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password" });
    res.json({ token: await newToken(user), user: publicUser(user) });
  } catch (e) { next(e); }
});

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));

router.post("/logout", protect, async (req, res, next) => {
  try {
    req.user.token = null;
    await req.user.save();
    res.json({ message: "Logged out" });
  } catch (e) { next(e); }
});

module.exports = router;