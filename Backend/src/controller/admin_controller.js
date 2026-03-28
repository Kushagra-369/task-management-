const Task = require("../model/user_model");


// 🟣 GET ALL TASKS + FILTERS
exports.getAllTasks = async (req, res) => {
  try {
    const { date, month, year, status } = req.query;

    let filter = {};

    // 📅 Exact date
    if (date) {
      filter.date = date;
    }

    // 📅 Month filter (YYYY-MM)
    if (month) {
      filter.date = { $regex: `^${month}` };
    }

    // 📅 Year filter (YYYY)
    if (year) {
      filter.date = { $regex: `^${year}` };
    }

    // 📌 Status filter
    if (status) {
      filter.status = status; // pending / approved / rejected
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.json(tasks);

  } catch (err) {
    console.error("GET ALL TASKS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.approveTask = async (req, res) => {
  try {
    const { approvedby } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // already approved check (optional)
    if (task.status === "approved") {
      return res.status(400).json({
        message: "Task already approved"
      });
    }

    task.status = "approved";

    task.approvalRemark = {
      approvedby: approvedby || "admin",
      approvedbydate: new Date()
    };

    await task.save();

    res.json({
      message: "Task approved successfully",
      task
    });

  } catch (err) {
    console.error("APPROVE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


exports.rejectTask = async (req, res) => {
  try {
    const { approvedby } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // already rejected check (optional)
    if (task.status === "rejected") {
      return res.status(400).json({
        message: "Task already rejected"
      });
    }

    task.status = "rejected";

    task.approvalRemark = {
      approvedby: approvedby || "admin",
      approvedbydate: new Date()
    };

    await task.save();

    res.json({
      message: "Task rejected successfully",
      task
    });

  } catch (err) {
    console.error("REJECT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};


exports.getPendingTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ status: "pending" })
      .sort({ createdAt: -1 });

    res.json(tasks);

  } catch (err) {
    console.error("PENDING ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};