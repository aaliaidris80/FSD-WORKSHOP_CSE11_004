const router = require("express").Router();
const { pool } = require("../config/db");
const { protect, allowRoles } = require("../middleware/auth");
router.use(protect);
const fields = ["employeeId", "name", "email", "phone", "designation", "joiningDate", "salary", "status"];
function clean(row) { return { ...row, _id: row.id }; }

router.get("/", async (req, res, next) => {
  try {
    let sql = "SELECT * FROM employees"; const values = []; const where = [];
    if (req.query.search) { const term = `%${req.query.search}%`; where.push("(employeeId LIKE ? OR name LIKE ? OR email LIKE ? OR designation LIKE ?)"); values.push(term, term, term, term); }
    if (["Active", "Inactive"].includes(req.query.status)) { where.push("status = ?"); values.push(req.query.status); }
    if (where.length) sql += " WHERE " + where.join(" AND ");
    sql += " ORDER BY createdAt DESC";
    const [rows] = await pool.query(sql, values);
    const employees = rows.map(clean);
    res.json({ count: employees.length, employees });
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try { const [rows] = await pool.query("SELECT * FROM employees WHERE id = ?", [req.params.id]); if (!rows.length) return res.status(404).json({ message: "Employee not found" }); res.json({ employee: clean(rows[0]) }); }
  catch (e) { next(e); }
});
router.post("/", allowRoles("admin", "manager"), async (req, res, next) => {
  try {
    const data = fields.map(k => req.body[k] ?? (k === "status" ? "Active" : null));
    if (data.some((v, i) => v === null && i !== 7)) return res.status(400).json({ message: "All employee fields are required" });
    const [result] = await pool.query(`INSERT INTO employees (${fields.join(",")}) VALUES (${fields.map(() => "?").join(",")})`, data);
    const [rows] = await pool.query("SELECT * FROM employees WHERE id = ?", [result.insertId]);
    res.status(201).json({ message: "Employee added", employee: clean(rows[0]) });
  } catch (e) { next(e); }
});
router.put("/:id", allowRoles("admin", "manager"), async (req, res, next) => {
  try {
    const updates = fields.filter(k => req.body[k] !== undefined);
    if (!updates.length) return res.status(400).json({ message: "No employee fields provided" });
    const values = updates.map(k => req.body[k]); values.push(req.params.id);
    const [result] = await pool.query(`UPDATE employees SET ${updates.map(k => `${k} = ?`).join(", ")} WHERE id = ?`, values);
    if (!result.affectedRows) return res.status(404).json({ message: "Employee not found" });
    const [rows] = await pool.query("SELECT * FROM employees WHERE id = ?", [req.params.id]);
    res.json({ message: "Employee updated", employee: clean(rows[0]) });
  } catch (e) { next(e); }
});
router.delete("/:id", allowRoles("admin"), async (req, res, next) => {
  try { const [result] = await pool.query("DELETE FROM employees WHERE id = ?", [req.params.id]); if (!result.affectedRows) return res.status(404).json({ message: "Employee not found" }); res.json({ message: "Employee deleted" }); }
  catch (e) { next(e); }
});
module.exports = router;
