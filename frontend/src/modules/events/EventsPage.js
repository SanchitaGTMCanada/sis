
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  CalendarCheck,
  CalendarClock,
  History,
  AlertCircle,
  ChevronDown,
  MapPinned,
  CalendarPlus,
} from "lucide-react";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "@/lib/api";

const initialForm = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  location: "",
};

function toDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
}

function formatDate(value) {
  if (!value) return "Date not available";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value) {
  if (!value) return "";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return "Date not available";

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start.toDateString() === end.toDateString()) {
    return formatDate(startDate);
  }

  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

function getEventStatus(event) {
  const now = new Date();
  const start = new Date(event.startDate);
  const end = new Date(event.endDate);

  if (now < start) return "UPCOMING";
  if (now > end) return "COMPLETED";

  return "ONGOING";
}

function EventStatus({ status }) {
  const styles = {
    UPCOMING: "bg-blue-50 text-blue-700",
    ONGOING: "bg-green-50 text-green-700",
    COMPLETED: "bg-gray-100 text-gray-600",
  };

  const labels = {
    UPCOMING: "Upcoming",
    ONGOING: "Ongoing",
    COMPLETED: "Past Event",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status]
      }`}
    >
      {labels[status]}
    </span>
  );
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

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function EventCard({ event, onEdit, onDelete }) {
  const status = getEventStatus(event);

  return (
    <div className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex min-h-[145px] items-center justify-center overflow-hidden bg-gradient-to-br from-[#6750D8] via-[#7966DF] to-[#A18CEB]">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-[20px] border-white/10" />
        <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full border-[18px] border-white/10" />

        <div className="relative text-center text-white">
          <CalendarDays size={35} className="mx-auto mb-2 opacity-90" />

          <p className="text-xs font-semibold uppercase tracking-[2px] text-white/80">
            {new Date(event.startDate).toLocaleDateString("en-IN", {
              month: "long",
            })}
          </p>

          <h3 className="text-4xl font-bold">
            {new Date(event.startDate).getDate()}
          </h3>

          <p className="mt-1 text-xs text-white/80">
            {new Date(event.startDate).getFullYear()}
          </p>
        </div>

        <div className="absolute right-4 top-4">
          <EventStatus status={status} />
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 transition group-hover:text-[#6750D8]">
          {event.title}
        </h3>

        <p className="mt-2 min-h-[42px] text-sm leading-6 text-gray-500 line-clamp-2">
          {event.description || "No event description provided."}
        </p>

        <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
          <div className="flex items-start gap-3 text-sm text-gray-600">
            <CalendarDays size={17} className="mt-0.5 shrink-0 text-[#6750D8]" />
            <div>
              <p className="font-medium">
                {formatDateRange(event.startDate, event.endDate)}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {formatTime(event.startDate)} – {formatTime(event.endDate)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <MapPin size={17} className="shrink-0 text-[#6750D8]" />
            <span>{event.location || "Location not specified"}</span>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button
            onClick={() => onEdit(event)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-purple-200 hover:bg-purple-50 hover:text-[#6750D8]"
          >
            <Pencil size={14} />
            Edit
          </button>

          <button
            onClick={() => onDelete(event)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEvents();

      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const statistics = useMemo(() => {
    return {
      total: events.length,
      upcoming: events.filter(
        (event) => getEventStatus(event) === "UPCOMING"
      ).length,
      ongoing: events.filter(
        (event) => getEventStatus(event) === "ONGOING"
      ).length,
      completed: events.filter(
        (event) => getEventStatus(event) === "COMPLETED"
      ).length,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events
      .filter((event) => {
        const searchMatch =
          !search ||
          event.title?.toLowerCase().includes(search.toLowerCase()) ||
          event.description?.toLowerCase().includes(search.toLowerCase()) ||
          event.location?.toLowerCase().includes(search.toLowerCase());

        const status = getEventStatus(event);

        const filterMatch =
          filter === "ALL" ||
          (filter === "UPCOMING" && status === "UPCOMING") ||
          (filter === "ONGOING" && status === "ONGOING") ||
          (filter === "COMPLETED" && status === "COMPLETED");

        return searchMatch && filterMatch;
      })
      .sort(
        (a, b) =>
          new Date(a.startDate).getTime() -
          new Date(b.startDate).getTime()
      );
  }, [events, search, filter]);

  const openCreateModal = () => {
    setEditingEvent(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);

    setForm({
      title: event.title || "",
      description: event.description || "",
      startDate: toDateTimeLocal(event.startDate),
      endDate: toDateTimeLocal(event.endDate),
      location: event.location || "",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingEvent(null);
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
      alert("Please enter an event title.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      alert("Please select both start and end dates.");
      return;
    }

    if (new Date(form.endDate) < new Date(form.startDate)) {
      alert("End date and time cannot be before the start date and time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
        location: form.location.trim(),
      };

      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
      } else {
        await createEvent(payload);
      }

      setShowModal(false);
      setEditingEvent(null);
      setForm(initialForm);

      await fetchEvents();
    } catch (err) {
      alert(err.message || "Unable to save event.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteEvent(event.id);
      await fetchEvents();
    } catch (err) {
      alert(err.message || "Unable to delete event.");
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
            <span className="font-medium text-[#6750D8]">Events</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Events Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organize campus activities, institutional events and important dates.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6750D8] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-[#5740C4]"
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Events"
          value={statistics.total}
          icon={CalendarDays}
          color="bg-purple-50 text-[#6750D8]"
          description="All recorded events"
        />

        <StatCard
          title="Upcoming Events"
          value={statistics.upcoming}
          icon={CalendarClock}
          color="bg-blue-50 text-blue-600"
          description="Scheduled for the future"
        />

        <StatCard
          title="Ongoing Events"
          value={statistics.ongoing}
          icon={CalendarCheck}
          color="bg-green-50 text-green-600"
          description="Currently taking place"
        />

        <StatCard
          title="Past Events"
          value={statistics.completed}
          icon={History}
          color="bg-gray-100 text-gray-600"
          description="Previously conducted"
        />
      </div>

      {/* Events section */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Institutional Events
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredEvents.length} event(s) found
            </p>
          </div>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 lg:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Search and filters */}
        <div className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-gray-50/60 p-5 md:grid-cols-2">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events, location..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
            />
          </div>

          <div className="relative">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-2.5 pr-10 text-sm text-gray-600 outline-none transition focus:border-[#6750D8]"
            >
              <option value="ALL">All Events</option>
              <option value="UPCOMING">Upcoming Events</option>
              <option value="ONGOING">Ongoing Events</option>
              <option value="COMPLETED">Past Events</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* Loading and error states */}
        {error && (
          <div className="m-5 flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </span>

            <button
              onClick={fetchEvents}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-[#6750D8]"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading events...
            </p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <CalendarDays
              size={40}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-700">
              No events found
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Try changing your search or create a new event.
            </p>

            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6750D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5740C4]"
            >
              <Plus size={16} />
              Create Event
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 bg-gray-50/40 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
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
                  {editingEvent ? "Edit Event" : "Create New Event"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add event details and schedule.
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
                  Event Title <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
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
                  placeholder="Describe the event..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Start Date & Time <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="datetime-local"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#6750D8]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    End Date & Time <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="datetime-local"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    min={form.startDate || undefined}
                    required
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#6750D8]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Event Location
                </label>

                <div className="relative">
                  <MapPinned
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Enter venue or location"
                    className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#6750D8] focus:ring-2 focus:ring-purple-100"
                  />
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
                    : editingEvent
                    ? "Update Event"
                    : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
