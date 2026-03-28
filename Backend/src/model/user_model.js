const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  studentId: {
    type: String,
    required: true
  },

  date: {
    type: String, // YYYY-MM-DD
    required: true
  },

  topic: {
    type: String,
    required: true
  },

  remark: {
    type: String,
    default: ""
  },

  task_time: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  approvalRemark: {
    approvedby: {
      type: String,
      default: ""
    },
    approvedbydate: {
      type: Date,
      default: ""
    },


  }

}, { timestamps: true });

// 🔒 one student per day
taskSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Task", taskSchema);