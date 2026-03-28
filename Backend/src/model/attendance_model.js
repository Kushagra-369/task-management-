const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // ya Student model jo bhi hai
      required: true
    },

    date: {
      type: String, // YYYY-MM-DD format
      required: true
    },

    status: {
      type: String,
      enum: ["yes", "no"],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// 🔥 Prevent duplicate attendance per day
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);