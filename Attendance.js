const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    dateKey: { type: String, required: true }, // "YYYY-MM-DD"
    checkIn: { type: Date },
    checkOut: { type: Date },
    workingHours: { type: Number, default: 0 },
    status: { type: String, enum: ["Present", "Incomplete"], default: "Present" }
  },
  { timestamps: true }
);

// One attendance record per user per day
attendanceSchema.index({ user: 1, dateKey: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);
