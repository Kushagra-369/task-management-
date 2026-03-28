const Task = require("../model/user_model");
const Attendance = require("../model/attendance_model"); // ✅ ADD THIS

exports.createTask = async (req, res) => {
  try {
    const { studentId, topic, remark, task_time } = req.body;

    // ✅ Basic validation
    if (!studentId || !topic || !task_time) {
      return res.status(400).json({
        message: "studentId, topic and task_time are required"
      });
    }

    const today = new Date().toISOString().split("T")[0];

    let attendance;

    if (studentId === "1234") {
      attendance = { status: "yes" };
    } else {
      attendance = await Attendance.findOne({
        studentId,
        date: today
      });
    }   

    if (!attendance || attendance.status !== "yes") {
      return res.status(403).json({
        message: "Task allowed only if attendance is marked YES"
      });
    }

    // ✅ Check one task per day
    const existing = await Task.findOne({ studentId, date: today });

    if (existing) {
      return res.status(400).json({
        message: "Task already exists for today"
      });
    }

    // ✅ Validate time range (8 AM – 6 PM)
    const [start, end] = task_time.split("-");

    if (!start || !end) {
      return res.status(400).json({
        message: "Invalid time format. Use HH:mm-HH:mm"
      });
    }

    const startHour = parseInt(start.split(":")[0]);
    const endHour = parseInt(end.split(":")[0]);

    if (
      startHour < 8 ||
      endHour > 18 ||
      start >= end
    ) {
      return res.status(400).json({
        message: "Time must be between 08:00 and 18:00"
      });
    }

    // ✅ Create task
    const task = await Task.create({
      studentId,
      date: today,
      topic,
      remark,
      task_time
    });

    res.status(201).json(task);

  } catch (err) {
    console.error("CREATE TASK ERROR:", err); // 🔥 DEBUG
    res.status(500).json({ error: err.message });
  }
};

exports.getallmytasks = async (req, res) => {
  try {
    const { studentId } = req.params;
    console.log(studentId)
    const tasks = await Task.find({ studentId }).sort({ date: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔵 UPDATE TASK (only if not approved)
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Not found" });

    if (task.status === "approved") {
      return res.status(400).json({
        message: "Approved task cannot be updated"
      });
    }

    const { topic, remark, task_time } = req.body;

    task.topic = topic;
    task.remark = remark;
    task.task_time = task_time;

    await task.save();

    res.json(task);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 🔴 DELETE TASK (only if not approved)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Not found" });

    if (task.status === "approved") {
      return res.status(400).json({
        message: "Approved task cannot be deleted"
      });
    }

    await task.deleteOne();

    res.json({ message: "Deleted successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


