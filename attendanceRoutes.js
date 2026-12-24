const router = require("express").Router();
const Attendance = require("../models/Attendance");
const { protect } = require("../middleware/auth");
router.use(protect);
const todayKey = () => new Date().toISOString().slice(0, 10);
router.post("/checkin", async (req, res, next) => {
  try {
    const dateKey = todayKey();
    let record = await Attendance.findOne({ user: req.user._id, dateKey });
    if (record && record.checkIn) return res.status(409).json({ message: "You have already checked in today" });
    if (!record) record = new Attendance({ user: req.user._id, dateKey });
    record.checkIn = new Date();
    record.status = "Incomplete";
    await record.save();
    res.status(201).json({ message: "Checked in successfully", attendance: record });
  } catch (e) { next(e); }
});
router.post("/checkout", async (req, res, next) => {
  try {
    const record = await Attendance.findOne({ user: req.user._id, dateKey: todayKey() });
    if (!record || !record.checkIn) return res.status(400).json({ message: "Please check in first" });
    if (record.checkOut) return res.status(409).json({ message: "You have already checked out today" });
    record.checkOut = new Date();
    record.workingHours = Math.max(0, Number(((record.checkOut - record.checkIn) / 3600000).toFixed(2)));
    record.status = "Present";
    await record.save();
    res.json({ message: "Checked out successfully", attendance: record });
  } catch (e) { next(e); }
});
router.get("/", async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" || req.user.role === "manager" ? {} : { user: req.user._id };
    const records = await Attendance.find(filter).populate("user", "name email").sort({ dateKey: -1 }).limit(100);
    res.json({ attendance: records });
  } catch (e) { next(e); }
});
module.exports = router;
