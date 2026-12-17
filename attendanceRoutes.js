const router = require("express").Router();
const { pool } = require("../config/db");
const { protect } = require("../middleware/auth");
router.use(protect);
const todayKey = () => new Date().toISOString().slice(0, 10);
function shape(row) { return { ...row, _id: row.id, user: { _id: row.userId, id: row.userId, name: row.name, email: row.email } }; }
router.post("/checkin", async (req, res, next) => {
  try {
    const dateKey = todayKey();
    const [found] = await pool.query("SELECT * FROM attendance WHERE userId = ? AND dateKey = ?", [req.user.id, dateKey]);
    if (found[0]?.checkIn) return res.status(409).json({ message: "You have already checked in today" });
    if (found.length) await pool.query("UPDATE attendance SET checkIn = NOW(), status = 'Incomplete' WHERE id = ?", [found[0].id]);
    else await pool.query("INSERT INTO attendance (userId, dateKey, checkIn, status) VALUES (?, ?, NOW(), 'Incomplete')", [req.user.id, dateKey]);
    const [rows] = await pool.query("SELECT * FROM attendance WHERE userId = ? AND dateKey = ?", [req.user.id, dateKey]);
    res.status(201).json({ message: "Checked in successfully", attendance: { ...rows[0], _id: rows[0].id } });
  } catch (e) { next(e); }
});
router.post("/checkout", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM attendance WHERE userId = ? AND dateKey = ?", [req.user.id, todayKey()]);
    const record = rows[0];
    if (!record || !record.checkIn) return res.status(400).json({ message: "Please check in first" });
    if (record.checkOut) return res.status(409).json({ message: "You have already checked out today" });
    await pool.query("UPDATE attendance SET checkOut = NOW(), workingHours = ROUND(TIMESTAMPDIFF(SECOND, checkIn, NOW()) / 3600, 2), status = 'Present' WHERE id = ?", [record.id]);
    const [updated] = await pool.query("SELECT * FROM attendance WHERE id = ?", [record.id]);
    res.json({ message: "Checked out successfully", attendance: { ...updated[0], _id: updated[0].id } });
  } catch (e) { next(e); }
});
router.get("/", async (req, res, next) => {
  try {
    const adminView = ["admin", "manager"].includes(req.user.role);
    const sql = `SELECT a.*, u.name, u.email FROM attendance a JOIN users u ON u.id = a.userId ${adminView ? "" : "WHERE a.userId = ?"} ORDER BY a.dateKey DESC LIMIT 100`;
    const [rows] = await pool.query(sql, adminView ? [] : [req.user.id]);
    res.json({ attendance: rows.map(shape) });
  } catch (e) { next(e); }
});
module.exports = router;
