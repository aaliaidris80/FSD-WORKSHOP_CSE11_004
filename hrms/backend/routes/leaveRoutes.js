const router = require("express").Router();
const { pool } = require("../config/db");
const { protect, allowRoles } = require("../middleware/auth");
router.use(protect);
function shape(row) { return { ...row, _id: row.id, user: { _id: row.userId, id: row.userId, name: row.name, email: row.email } }; }
router.post("/", async (req, res, next) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    if (!leaveType || !startDate || !endDate || !reason) return res.status(400).json({ message: "All leave fields are required" });
    if (new Date(endDate) < new Date(startDate)) return res.status(400).json({ message: "End date cannot be before start date" });
    if (!["Casual", "Sick", "Earned"].includes(leaveType)) return res.status(400).json({ message: "Invalid leave type" });
    const [result] = await pool.query("INSERT INTO leaves (userId, leaveType, startDate, endDate, reason) VALUES (?, ?, ?, ?, ?)", [req.user.id, leaveType, startDate, endDate, reason.trim()]);
    const [rows] = await pool.query("SELECT l.*, u.name, u.email FROM leaves l JOIN users u ON u.id = l.userId WHERE l.id = ?", [result.insertId]);
    res.status(201).json({ message: "Leave request submitted", leave: shape(rows[0]) });
  } catch (e) { next(e); }
});
router.get("/", async (req, res, next) => {
  try {
    const adminView = ["admin", "manager"].includes(req.user.role);
    const sql = `SELECT l.*, u.name, u.email FROM leaves l JOIN users u ON u.id = l.userId ${adminView ? "" : "WHERE l.userId = ?"} ORDER BY l.createdAt DESC`;
    const [rows] = await pool.query(sql, adminView ? [] : [req.user.id]);
    res.json({ leaves: rows.map(shape) });
  } catch (e) { next(e); }
});
router.patch("/:id/status", allowRoles("admin", "manager"), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["Approved", "Rejected"].includes(status)) return res.status(400).json({ message: "Status must be Approved or Rejected" });
    const [result] = await pool.query("UPDATE leaves SET status = ?, reviewedBy = ? WHERE id = ?", [status, req.user.id, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: "Leave request not found" });
    const [rows] = await pool.query("SELECT l.*, u.name, u.email FROM leaves l JOIN users u ON u.id = l.userId WHERE l.id = ?", [req.params.id]);
    res.json({ message: "Leave request updated", leave: shape(rows[0]) });
  } catch (e) { next(e); }
});
module.exports = router;
