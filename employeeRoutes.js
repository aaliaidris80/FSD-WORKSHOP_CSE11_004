const router = require("express").Router();
const Employee = require("../models/Employee");
const { protect, allowRoles } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) {
      const re = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = ["employeeId", "name", "email", "designation"].map(k => ({ [k]: re }));
    }
    if (["Active", "Inactive"].includes(req.query.status)) filter.status = req.query.status;
    const employees = await Employee.find(filter).sort({ createdAt: -1 });
    res.json({ count: employees.length, employees });
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const item = await Employee.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Employee not found" });
    res.json({ employee: item });
  } catch (e) { next(e); }
});
router.post("/", allowRoles("admin", "manager"), async (req, res, next) => {
  try {
    const item = await Employee.create(req.body);
    res.status(201).json({ message: "Employee added", employee: item });
  } catch (e) { next(e); }
});
router.put("/:id", allowRoles("admin", "manager"), async (req, res, next) => {
  try {
    const item = await Employee.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
    if (!item) return res.status(404).json({ message: "Employee not found" });
    res.json({ message: "Employee updated", employee: item });
  } catch (e) { next(e); }
});
router.delete("/:id", allowRoles("admin"), async (req, res, next) => {
  try {
    const item = await Employee.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Employee not found" });
    res.json({ message: "Employee deleted" });
  } catch (e) { next(e); }
});
module.exports = router;
