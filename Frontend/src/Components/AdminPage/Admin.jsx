import React, { useEffect, useState } from "react";
import axios from "axios";
import { localUrl } from "../../config/api";

export default function Admin() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // Track which task is being processed

  // 🔥 Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);

      let url = `${localUrl}/get_all_tasks`;

      if (filter === "pending") {
        url = `${localUrl}/get_pending_tasks`;
      } else if (filter !== "all") {
        url = `${localUrl}/get_all_tasks?status=${filter}`;
      }

      const res = await axios.get(url);
      setTasks(res.data);

    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  // ✅ Approve task (works for pending and rejected tasks)
  const handleApprove = async (id) => {
    try {
      setActionLoading(id);
      await axios.put(`${localUrl}/approve_task/${id}`, {
        approvedby: "admin"
      });

      // Refresh tasks after approval
      await fetchTasks();
      
      // Optional: Show success message
      console.log("Task approved successfully");
    } catch (err) {
      console.error("APPROVE ERROR:", err);
      // Optional: Show error message to user
      alert("Failed to approve task. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  // ❌ Reject task
  const handleReject = async (id) => {
    try {
      setActionLoading(id);
      await axios.put(`${localUrl}/reject_task/${id}`, {
        approvedby: "admin"
      });

      // Refresh tasks after rejection
      await fetchTasks();
      
      // Optional: Show success message
      console.log("Task rejected successfully");
    } catch (err) {
      console.error("REJECT ERROR:", err);
      // Optional: Show error message to user
      alert("Failed to reject task. Please try again.");
    } finally {
      setActionLoading(null);
    }
  };

  // Helper function to determine if approve button should be shown
  const shouldShowApproveButton = (status) => {
    return status === "pending" || status === "rejected";
  };

  // Helper function to determine if reject button should be shown
  const shouldShowRejectButton = (status) => {
    return status === "pending";
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>

      {/* 🔥 Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {["all", "pending", "approved", "rejected"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded capitalize ${
              filter === f
                ? "bg-blue-600 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* 📊 Stats Summary */}
      {!loading && tasks.length > 0 && (
        <div className="mb-6 grid grid-cols-4 gap-3">
          <div className="bg-blue-100 p-3 rounded text-center">
            <p className="text-sm text-blue-600">Total</p>
            <p className="text-xl font-bold">{tasks.length}</p>
          </div>
          <div className="bg-yellow-100 p-3 rounded text-center">
            <p className="text-sm text-yellow-600">Pending</p>
            <p className="text-xl font-bold">
              {tasks.filter(t => t.status === "pending").length}
            </p>
          </div>
          <div className="bg-green-100 p-3 rounded text-center">
            <p className="text-sm text-green-600">Approved</p>
            <p className="text-xl font-bold">
              {tasks.filter(t => t.status === "approved").length}
            </p>
          </div>
          <div className="bg-red-100 p-3 rounded text-center">
            <p className="text-sm text-red-600">Rejected</p>
            <p className="text-xl font-bold">
              {tasks.filter(t => t.status === "rejected").length}
            </p>
          </div>
        </div>
      )}

      {/* 🔄 Loading */}
      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No tasks found for {filter} filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="border p-4 rounded shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <p><b>Student ID:</b> {task.studentId}</p>
                  <p><b>Topic:</b> {task.topic}</p>
                  <p><b>Time:</b> {task.task_time}</p>
                  <p><b>Date:</b> {new Date(task.date).toLocaleDateString()}</p>
                  <p>
                    <b>Status:</b>{" "}
                    <span
                      className={`font-semibold px-2 py-1 rounded text-sm ${
                        task.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : task.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {task.status.toUpperCase()}
                    </span>
                  </p>
                  {task.approvedby && (
                    <p><b>Approved/Rejected by:</b> {task.approvedby}</p>
                  )}
                </div>
              </div>

              {/* 🔥 Actions - Now shows Approve for rejected tasks too */}
              <div className="flex gap-2">
                {/* Approve button - Shows for pending AND rejected tasks */}
                {shouldShowApproveButton(task.status) && (
                  <button
                    onClick={() => handleApprove(task._id)}
                    disabled={actionLoading === task._id}
                    className={`bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors ${
                      actionLoading === task._id ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {actionLoading === task._id ? "Processing..." : "Approve"}
                  </button>
                )}

                {/* Reject button - Only shows for pending tasks */}
                {shouldShowRejectButton(task.status) && (
                  <button
                    onClick={() => handleReject(task._id)}
                    disabled={actionLoading === task._id}
                    className={`bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors ${
                      actionLoading === task._id ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {actionLoading === task._id ? "Processing..." : "Reject"}
                  </button>
                )}

                {/* Optional: Add view details button for all tasks */}
                <button
                  onClick={() => {
                    // You can implement a modal or navigation to view task details
                    console.log("View task details:", task);
                  }}
                  className="bg-gray-500 text-white px-3 py-2 rounded hover:bg-gray-600 transition-colors text-sm"
                  title="View Details"
                >
                  📋
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Optional: Add refresh button */}
      <div className="mt-6 text-center">
        <button
          onClick={fetchTasks}
          disabled={loading}
          className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh Tasks"}
        </button>
      </div>
    </div>
  );
}