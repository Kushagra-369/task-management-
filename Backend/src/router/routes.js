const express = require("express");
const router = express.Router();

const {
  createTask,
  getallmytasks,
  updateTask,
  deleteTask,
} = require("../controller/user_controller");

const { getAllTasks , approveTask, rejectTask, getPendingTasks } = require("../controller/admin_controller");
const { AdminAuthenticate, AdminAuthorize, CoAuthenticate, COAuthorize } = require("../middleware/user_auth");

// student
router.post("/create_tasks", createTask);
router.get("/get_my_tasks/:studentId", getallmytasks);
router.put("/update_tasks/:id", updateTask);
router.delete("/delete_tasks/:id", deleteTask);



// 🟣 Get all tasks (admin only)
router.get(
  "/get_all_tasks",
  AdminAuthenticate,
  AdminAuthorize,
  getAllTasks
);


// 🟡 Get pending tasks (admin + CO allowed)
router.get(
  "/get_pending_tasks",
  AdminAuthenticate,   // ya CoAuthenticate (depends system)
  getPendingTasks
);


// 🟢 Approve task (admin only)
router.put(
  "/approve_task/:id",
  AdminAuthenticate,
  AdminAuthorize,
  approveTask
);


// 🔴 Reject task (admin only)
router.put(
  "/reject_task/:id",
  AdminAuthenticate,
  AdminAuthorize,
  rejectTask
);

module.exports = router;
