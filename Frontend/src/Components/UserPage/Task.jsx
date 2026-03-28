import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { showSuccessToast, showErrorToast } from '../tostNotification/Notification';
import { localUrl } from '../../config/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlus, FiTrash2, FiFilter, FiCalendar, FiClock,
  FiEdit2, FiCheckCircle, FiX, FiChevronDown
} from 'react-icons/fi';
import { MdClose, MdSave, MdOutlineTask, MdAccessTime } from 'react-icons/md';
import { FaRegClock, FaHourglassHalf, FaSun, FaMoon, FaCoffee, FaBook, FaLaptop } from 'react-icons/fa';
import { format } from 'date-fns';

export default function Task() {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [selectedDate, setSelectedDate] = useState('');
  const [taskItems, setTaskItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openTimePicker, setOpenTimePicker] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [editFormData, setEditFormData] = useState({
    topic: '',
    remark: '',
    task_time: ''
  });

  const userId = "1234" // ✅ ADD THIS TO GET USER ID FROM LOCAL STORAGE

  // Current date
  const currentDate = new Date().toISOString().split('T')[0];
  const currentFormattedDate = format(new Date(currentDate), 'EEEE, MMMM d, yyyy');

  // Filter options
  const [filterValue, setFilterValue] = useState('');

  // Time picker states
  const [tempStartTime, setTempStartTime] = useState('');
  const [tempEndTime, setTempEndTime] = useState('');

  // Load tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // Apply filters whenever tasks, filterType, or filterValue changes
  useEffect(() => {
    applyFilters();
  }, [tasks, filterType, filterValue]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${localUrl}/get_my_tasks/${userId}`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      showErrorToast('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...tasks];

    if (filterType === 'day' && filterValue) {
      filtered = filtered.filter(task => task.date === filterValue);
    } else if (filterType === 'month' && filterValue) {
      filtered = filtered.filter(task => task.date.startsWith(filterValue));
    } else if (filterType === 'year' && filterValue) {
      filtered = filtered.filter(task => task.date.startsWith(filterValue));
    }

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    setFilteredTasks(filtered);
  };

  // Add new task item to the list
  const addTaskItem = () => {
    const newTaskItem = {
      id: Date.now(),
      topic: '',
      remark: '',
      task_time: '',
      date: currentDate
    };
    setTaskItems([...taskItems, newTaskItem]);
  };

  // Remove task item from list
  const removeTaskItem = (id) => {
    setTaskItems(taskItems.filter(item => item.id !== id));
  };

  // Update task item
  const updateTaskItem = (id, field, value) => {
    setTaskItems(taskItems.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  // Format time for display
  const formatTimeForDisplay = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  // Set custom time range
  const setCustomTimeRange = (taskId) => {
    if (!tempStartTime || !tempEndTime) {
      showErrorToast('Please select both start and end time');
      return;
    }

    if (tempStartTime >= tempEndTime) {
      showErrorToast('End time must be after start time');
      return;
    }

    const startHour = parseInt(tempStartTime.split(':')[0]);
    const endHour = parseInt(tempEndTime.split(':')[0]);

    // Validate time range between 8 AM and 6 PM
    if (startHour < 8 || endHour > 18 || (endHour === 18 && parseInt(tempEndTime.split(':')[1]) > 0)) {
      showErrorToast('Time must be between 8:00 AM and 6:00 PM');
      return;
    }

    const timeRange = `${tempStartTime}-${tempEndTime}`;
    updateTaskItem(taskId, 'task_time', timeRange);
    setOpenTimePicker(null);
    setTempStartTime('');
    setTempEndTime('');
  };

  // Submit all tasks to backend
  const handleSubmitTasks = async () => {
    // Validate all tasks
    const invalidTasks = taskItems.filter(task => !task.topic.trim() || !task.task_time);
    if (invalidTasks.length > 0) {
      showErrorToast('Please fill in topic and select time for all tasks');
      return;
    }

    if (taskItems.length === 0) {
      showErrorToast('Please add at least one task');
      return;
    }

    try {
      setSubmitting(true);

      // Submit each task individually using the create endpoint
      for (const task of taskItems) {
        const taskData = {
          studentId: userId,   // ✅ ADD THIS
          topic: task.topic,
          remark: task.remark || '',
          task_time: task.task_time
        };

        console.log(taskData)

        await axios.post(`${localUrl}/create_tasks`, taskData);
      }

      // Refresh tasks list
      await fetchTasks();

      // Clear task items
      setTaskItems([]);

      showSuccessToast(`${taskItems.length} task(s) added successfully`);
    } catch (error) {
      console.error('Error submitting tasks:', error);
      showErrorToast('Failed to submit tasks');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        setLoading(true);
        await axios.delete(`${localUrl}/delete_tasks/${taskId}`);
        await fetchTasks(); // Refresh the tasks list
        showSuccessToast('Task deleted successfully');
      } catch (error) {
        console.error('Error deleting task:', error);
        showErrorToast('Failed to delete task');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setEditFormData({
      topic: task.topic,
      remark: task.remark || '',
      task_time: task.task_time || ''
    });
  };

  const handleUpdateTask = async () => {
    if (!editFormData.topic.trim()) {
      showErrorToast('Please enter a topic');
      return;
    }

    if (!editFormData.task_time) {
      showErrorToast('Please select a time for the task');
      return;
    }

    try {
      setSubmitting(true);
      await axios.put(`${localUrl}/update_tasks/${editingTask._id}`, {
        topic: editFormData.topic,
        remark: editFormData.remark,
        task_time: editFormData.task_time,
        date: editingTask.date
      });

      await fetchTasks(); // Refresh the tasks list
      setEditingTask(null);
      showSuccessToast('Task updated successfully');
    } catch (error) {
      console.error('Error updating task:', error);
      showErrorToast('Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  const getDateFilterOptions = () => {
    if (filterType === 'day') {
      return (
        <input
          type="date"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
          placeholder="Select date"
        />
      );
    } else if (filterType === 'month') {
      return (
        <input
          type="month"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
          placeholder="Select month"
        />
      );
    } else if (filterType === 'year') {
      return (
        <input
          type="number"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
          placeholder="Enter year (e.g., 2024)"
          min="2000"
          max="2100"
        />
      );
    }
    return null;
  };

  const groupTasksByDate = () => {
    const grouped = {};
    filteredTasks.forEach(task => {
      if (!grouped[task.date]) {
        grouped[task.date] = [];
      }
      grouped[task.date].push(task);
    });
    return grouped;
  };

  const groupedTasks = groupTasksByDate();

  // Sort tasks by time
  const sortTasksByTime = (tasks) => {
    return [...tasks].sort((a, b) => {
      const timeA = a.task_time ? a.task_time.split('-')[0] : '00:00';
      const timeB = b.task_time ? b.task_time.split('-')[0] : '00:00';
      return timeA.localeCompare(timeB);
    });
  };

  // Format time range for display
  const formatTimeRange = (timeRange) => {
    if (!timeRange) return '';
    const [start, end] = timeRange.split('-');
    return `${formatTimeForDisplay(start)} - ${formatTimeForDisplay(end)}`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                Edit Task
              </h3>
              <button
                onClick={() => setEditingTask(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Topic/Title *
                </label>
                <input
                  type="text"
                  value={editFormData.topic}
                  onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                  placeholder="Enter task topic"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Remark/Description
                </label>
                <textarea
                  value={editFormData.remark}
                  onChange={(e) => setEditFormData({ ...editFormData, remark: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                  rows="3"
                  placeholder="Add any additional details..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Time Range *
                </label>
                <input
                  type="text"
                  value={formatTimeRange(editFormData.task_time)}
                  onChange={(e) => {
                    // You can add a time picker here if needed
                    // For now, keep it as read-only or add time picker
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                  placeholder="Select time range"
                  readOnly
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  To change time, please delete and create a new task
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleUpdateTask}
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <MdSave size={18} />
                  )}
                  Update Task
                </button>
                <button
                  onClick={() => setEditingTask(null)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <MdOutlineTask size={28} />
            Task Manager
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Schedule your tasks with custom time slots (8:00 AM - 6:00 PM)</p>
        </div>
      </div>

      {/* Add New Tasks Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm mb-6 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <FiPlus size={20} />
            Add New Tasks
          </h3>
          <p className="text-blue-100 text-sm mt-1">
            Date: {currentFormattedDate}
          </p>
        </div>

        <div className="p-6">
          {/* Task Items List */}
          {taskItems.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-3">
                <MdOutlineTask size={48} className="mx-auto" />
              </div>
              <p className="text-gray-500 dark:text-gray-400">No tasks added yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Click the button below to add your first task</p>
            </div>
          ) : (
            <div className="space-y-4 mb-6">
              {taskItems.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 relative"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                      Task #{index + 1}
                    </h4>
                    <button
                      onClick={() => removeTaskItem(task.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Custom Time Range Picker */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <MdAccessTime className="inline mr-1" size={16} />
                        Select Time Range (8:00 AM - 6:00 PM) *
                      </label>
                      <div className="relative">
                        <button
                          onClick={() => setOpenTimePicker(openTimePicker === task.id ? null : task.id)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <FaRegClock size={14} />
                            <span>
                              {task.task_time ? (
                                formatTimeRange(task.task_time)
                              ) : (
                                <span className="text-gray-500">Click to select time range</span>
                              )}
                            </span>
                          </div>
                          <FiChevronDown size={18} />
                        </button>

                        <AnimatePresence>
                          {openTimePicker === task.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4"
                            >
                              <div className="space-y-3">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Start Time
                                  </label>
                                  <input
                                    type="time"
                                    value={tempStartTime}
                                    onChange={(e) => setTempStartTime(e.target.value)}
                                    min="08:00"
                                    max="17:00"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    End Time
                                  </label>
                                  <input
                                    type="time"
                                    value={tempEndTime}
                                    onChange={(e) => setTempEndTime(e.target.value)}
                                    min="08:00"
                                    max="18:00"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                                  />
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setCustomTimeRange(task.id)}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors"
                                  >
                                    Apply Time
                                  </button>
                                  <button
                                    onClick={() => {
                                      setOpenTimePicker(null);
                                      setTempStartTime('');
                                      setTempEndTime('');
                                    }}
                                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                  <p>⏰ Available time: 8:00 AM to 6:00 PM</p>
                                  <p className="mt-1">💡 Tip: End time must be after start time</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Topic/Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Topic/Title *
                      </label>
                      <input
                        type="text"
                        value={task.topic}
                        onChange={(e) => updateTaskItem(task.id, 'topic', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                        placeholder="Enter task topic (e.g., Mathematics Homework)"
                      />
                    </div>

                    {/* Remark/Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Remark/Description
                      </label>
                      <textarea
                        value={task.remark}
                        onChange={(e) => updateTaskItem(task.id, 'remark', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
                        rows="2"
                        placeholder="Add any additional details or instructions..."
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={addTaskItem}
              className="flex-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <FiPlus size={18} />
              Add Another Task
            </button>

            {taskItems.length > 0 && (
              <button
                onClick={handleSubmitTasks}
                disabled={submitting}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <MdSave size={18} />
                )}
                Submit All Tasks ({taskItems.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-500" />
            <span className="font-medium text-gray-700 dark:text-gray-300">Filter by:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setFilterType('all');
                setFilterValue('');
              }}
              className={`px-3 py-1 rounded-full transition-colors ${filterType === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
            >
              All Tasks
            </button>
            <button
              onClick={() => {
                setFilterType('day');
                setFilterValue('');
              }}
              className={`px-3 py-1 rounded-full transition-colors ${filterType === 'day'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
            >
              Day
            </button>
            <button
              onClick={() => {
                setFilterType('month');
                setFilterValue('');
              }}
              className={`px-3 py-1 rounded-full transition-colors ${filterType === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
            >
              Month
            </button>
            <button
              onClick={() => {
                setFilterType('year');
                setFilterValue('');
              }}
              className={`px-3 py-1 rounded-full transition-colors ${filterType === 'year'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
            >
              Year
            </button>
          </div>
          {filterType !== 'all' && (
            <div className="flex-1 min-w-[200px]">
              {getDateFilterOptions()}
            </div>
          )}
          {(filterType !== 'all' && filterValue) && (
            <button
              onClick={() => setFilterValue('')}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              Clear Filter
            </button>
          )}
        </div>
      </div>

      {/* Existing Tasks Display */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
          <FiCheckCircle size={20} />
          Existing Tasks
        </h3>

        {loading && tasks.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
            <MdOutlineTask size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No tasks found</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              {filterType !== 'all' ? 'Try changing your filter criteria' : 'Add your first task using the form above'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedTasks).map(([date, dateTasks]) => (
              <div key={date} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                  <div className="flex items-center gap-2">
                    <FiCalendar className="text-blue-600" />
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">
                      {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                    </h3>
                    <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
                      {dateTasks.length} task{dateTasks.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {sortTasksByTime(dateTasks).map((task) => (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {task.task_time && (
                              <span className="flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">
                                <FaRegClock size={12} />
                                <span>{formatTimeRange(task.task_time)}</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <FiCheckCircle className="text-green-500" size={16} />
                            <h4 className="font-medium text-gray-800 dark:text-gray-200">
                              {task.topic}
                            </h4>
                          </div>
                          {task.remark && (
                            <p className="text-gray-600 dark:text-gray-400 text-sm ml-6 mt-1">
                              {task.remark}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Edit task"
                          >
                            <FiEdit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task._id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete task"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}