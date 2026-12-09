
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  UserRound,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Filter,
  ChevronDown,
  ListTodo,
} from "lucide-react";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStaff,
} from "@/lib/api";

const STATUS_OPTIONS = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const initialForm = {
  title: "",
  description: "",
  status: "TODO",
  priority: "MEDIUM",
  dueDate: "",
  assignedToId: "",
};

function formatStatus(status) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.label || status;
}

function formatPriority(priority) {
  return PRIORITY_OPTIONS.find((item) => item.value === priority)?.label || priority;
}

function formatDate(date) {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDateInputValue(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isOverdue(task) {
  if (!task.dueDate || task.status === "COMPLETED") return false;

  const due = new Date(task.dueDate);
  const today = new Date();

  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return due < today;
}

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
          <p className="mt-1 text-xs text-gray-400">{description}</p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    TODO: "bg-gray-100 text-gray-700",
    IN_PROGRESS: "bg-blue-50 text-blue-700",
    COMPLETED: "bg-green-50 text-green-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const styles = {
    LOW: "bg-gray-100 text-gray-600",
    MEDIUM: "bg-blue-50 text-blue-700",
    HIGH: "bg-orange-50 text-orange-700",
    URGENT: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[priority] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatPriority(priority)}
    </span>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [staff, setStaff] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTasks();

      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStaff = useCallback(async () => {
    try {
      const response = await getTaskStaff();
      setStaff(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Unable to load staff:", err);
      setStaff([]);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
    fetchStaff();
  }, [fetchTasks, fetchStaff]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const searchMatch =
        !search ||
        task.title?.toLowerCase().includes(search.toLowerCase()) ||
        task.description?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" || task.status === statusFilter;

      const priorityMatch =
        priorityFilter === "All" || task.priority === priorityFilter;

      return searchMatch && statusMatch && priorityMatch;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const statistics = useMemo(() => {
    return {
      total: tasks.length,
      todo: tasks.filter((task) => task.status === "TODO").length,
      inProgress: tasks.filter((task) => task.status === "IN_PROGRESS").length,
      completed: tasks.filter((task) => task.status === "COMPLETED").length,
    };
  }, [tasks]);

  const openCreateModal = () => {
    setEditingTask(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);

    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "TODO",
      priority: task.priority || "MEDIUM",
      dueDate: getDateInputValue(task.dueDate),
      assignedToId: task.assignedToId
        ? String(task.assignedToId)
        : "",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingTask(null);
    setForm(initialForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      alert("Please enter a task title.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || null,
        assignedToId: form.assignedToId
          ? Number(form.assignedToId)
          : null,
      };

      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        await createTask(payload);
      }

      setShowModal(false);
      setEditingTask(null);
      setForm(initialForm);

      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      await updateTask(task.id, {
        title: task.title,
        description: task.description || "",
        status: newStatus,
        priority: task.priority,
        dueDate: task.dueDate || null,
        assignedToId: task.assignedToId || null,
      });

      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to update task status.");
    }
  };

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteTask(task.id);
      await fetchTasks();
    } catch (err) {
      alert(err.message || "Unable to delete task.");
    }
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#F8F8FC] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Workspace</span>
            <span>/</span>
            <span className="font-medium text-[#6750D8]">Tasks</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Task Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organize and monitor your institutional tasks and responsibilities.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6750D8] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-[#5740C4]"
        >
          <Plus size={18} />
          Create Task
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={statistics.total}
          icon={ClipboardList}
          color="bg-purple-50 text-[#6750D8]"
          description="All recorded tasks"
        />

        <StatCard
          title="To Do"
          value={statistics.todo}
          icon={ListTodo}
          color="bg-gray-100 text-gray-600"
          description="Waiting to be started"
        />

        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          icon={Clock}
          color="bg-blue-50 text-blue-600"
          description="Currently being handled"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
          description="Successfully completed"
        />
      </div>

      {/* Task list */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Tasks</h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredTasks.length} task(s) found
            </p>
          </div>

          <button
            onClick={fetchTasks}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 lg:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-gray-50/60 p-5 md:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div className="relative">
            <Filter
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-600 outline-none focus:border-[#6750D8]"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>

          <div className="relative">
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-2.5 pr-9 text-sm text-gray-600 outline-none focus:border-[#6750D8]"
            >
              <option value="All">All Priorities</option>
              {PRIORITY_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </span>

            <button
              onClick={fetchTasks}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-white text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-4 font-semibold">Task Details</th>
                <th className="px-5 py-4 font-semibold">Priority</th>
                <th className="px-5 py-4 font-semibold">Due Date</th>
                <th className="px-5 py-4 font-semibold">Assigned To</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <RefreshCw
                      size={25}
                      className="mx-auto animate-spin text-[#6750D8]"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading tasks...
                    </p>
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <ClipboardList
                      size={35}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 font-semibold text-gray-700">
                      No tasks found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your filters or create a new task.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition hover:bg-purple-50/30"
                  >
                    <td className="px-6 py-5">
                      <div className="max-w-sm">
                        <p className="font-semibold text-gray-800">
                          {task.title}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                          {task.description || "No description provided"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      <PriorityBadge priority={task.priority} />
                    </td>

                    <td className="px-5 py-5">
                      <div
                        className={`flex items-center gap-2 text-sm ${
                          isOverdue(task)
                            ? "font-semibold text-red-600"
                            : "text-gray-500"
                        }`}
                      >
                        <CalendarDays size={15} />
                        <span>{formatDate(task.dueDate)}</span>
                      </div>

                      {isOverdue(task) && (
                        <span className="mt-1 block text-xs text-red-500">
                          Overdue
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-50 text-[#6750D8]">
                          <UserRound size={15} />
                        </div>

                        <span>
                          {task.assignedTo?.name || "Unassigned"}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-5">
                      <StatusBadge status={task.status} />

                      <select
                        value={task.status}
                        onChange={(event) =>
                          handleStatusChange(task, event.target.value)
                        }
                        className="mt-2 block max-w-[145px] rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-600 outline-none focus:border-[#6750D8]"
                        aria-label={`Update status for ${task.title}`}
                      >
                        {STATUS_OPTIONS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(task)}
                          title="Edit task"
                          className="rounded-lg p-2 text-gray-400 transition hover:bg-purple-50 hover:text-[#6750D8]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(task)}
                          title="Delete task"
                          className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gray-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingTask ? "Edit Task" : "Create New Task"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add and manage institutional responsibilities.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Task Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe the task..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#6750D8]"
                  >
                    {PRIORITY_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#6750D8]"
                  >
                    {STATUS_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Due Date
                  </label>

                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#6750D8]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Assign Staff
                  </label>

                  <select
                    name="assignedToId"
                    value={form.assignedToId}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#6750D8]"
                  >
                    <option value="">Unassigned</option>

                    {staff.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                        {member.role?.name
                          ? ` - ${member.role.name}`
                          : ""}
                      </option>
                    ))}
                  </select>

                  {staff.length === 0 && (
                    <p className="mt-1.5 text-xs text-gray-400">
                      No active staff members available.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6750D8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5740C4] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingTask
                    ? "Update Task"
                    : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
