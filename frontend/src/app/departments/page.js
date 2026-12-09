"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  BookOpen,
  Search,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  CheckCircle2,
} from "lucide-react";

import { getPrograms, getStudents } from "@/lib/api";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"
).replace(/\/$/, "");

const EMPTY_FORM = {
  name: "",
  code: "",
  description: "",
};

async function readApiResponse(response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }

  return result;
}

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const [departmentResponse, programResponse, studentResponse] =
        await Promise.all([
          fetch(`${API_URL}/departments`).then(readApiResponse),
          getPrograms(),
          getStudents(),
        ]);

      const departmentRows = departmentResponse?.data || [];
      const programs = programResponse?.data || [];
      const students = studentResponse?.data || [];

      const result = departmentRows.map((department) => {
        const departmentPrograms = programs.filter(
          (program) =>
            String(program.departmentId ?? program.department?.id) ===
            String(department.id)
        );

        const studentCount = students.filter(
          (student) =>
            String(student.program?.department?.id) === String(department.id)
        ).length;

        return {
          ...department,
          programCount:
            department._count?.programs ?? departmentPrograms.length,
          studentCount,
          programs: departmentPrograms.map((program) => program.name),
        };
      });

      setDepartments(result);
    } catch (err) {
      setError(err.message || "Unable to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const filteredDepartments = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return departments;

    return departments.filter((department) => {
      return (
        department.name?.toLowerCase().includes(term) ||
        department.code?.toLowerCase().includes(term)
      );
    });
  }, [departments, search]);

  const totalStudents = departments.reduce(
    (sum, department) => sum + department.studentCount,
    0
  );

  const totalPrograms = departments.reduce(
    (sum, department) => sum + department.programCount,
    0
  );

  const departmentColors = [
    {
      background: "bg-[#F1EAF7]",
      color: "text-[#70439A]",
      border: "border-[#E8DDF0]",
    },
    {
      background: "bg-[#FBF2DF]",
      color: "text-[#A87925]",
      border: "border-[#F1E6CB]",
    },
    {
      background: "bg-[#EDF5EF]",
      color: "text-[#527A5B]",
      border: "border-[#DCEBDD]",
    },
    {
      background: "bg-[#EDF3F8]",
      color: "text-[#47799A]",
      border: "border-[#DCE8F1]",
    },
  ];

  const openAddModal = () => {
    setEditingDepartment(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (department) => {
    setEditingDepartment(department);
    setForm({
      name: department.name || "",
      code: department.code || "",
      description: department.description || "",
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingDepartment(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setActionMessage("");

    if (!form.name.trim() || !form.code.trim()) {
      setFormError("Department name and code are required.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingDepartment);
      const url = isEditing
        ? `${API_URL}/departments/${editingDepartment.id}`
        : `${API_URL}/departments`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description.trim(),
        }),
      });

      const result = await readApiResponse(response);

      setModalOpen(false);
      setEditingDepartment(null);
      setForm(EMPTY_FORM);
      setActionMessage(
        result.message ||
          (isEditing
            ? "Department updated successfully."
            : "Department created successfully.")
      );

      await loadDepartments();
    } catch (err) {
      setFormError(err.message || "Unable to save department.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingDepartment) return;

    try {
      setDeleting(true);
      setError("");
      setActionMessage("");

      const response = await fetch(
        `${API_URL}/departments/${deletingDepartment.id}`,
        { method: "DELETE" }
      );

      const result = await readApiResponse(response);

      setDeletingDepartment(null);
      setActionMessage(result.message || "Department deleted successfully.");
      await loadDepartments();
    } catch (err) {
      setError(err.message || "Unable to delete department.");
      setDeletingDepartment(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F6FB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Page Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#70439A]">
              <Building2 size={16} />
              Academic Management
              <ChevronRight size={14} />
              Departments
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#280A47] sm:text-4xl">
              Departments
            </h1>

            <p className="mt-2 text-sm text-[#89818E]">
              Manage academic departments, programs and student enrolments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={loadDepartments}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DDF0] bg-white px-5 py-3 text-sm font-bold text-[#70439A] shadow-sm transition hover:bg-[#F5EFFA] disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#42146D]"
            >
              <Plus size={17} />
              Add Department
            </button>
          </div>
        </section>

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Departments
              </p>
              <span className="rounded-xl bg-[#F1EAF7] p-3 text-[#70439A]">
                <Building2 size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : departments.length}
            </h2>
          </div>

          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Programs
              </p>
              <span className="rounded-xl bg-[#FBF2DF] p-3 text-[#A87925]">
                <BookOpen size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : totalPrograms}
            </h2>
          </div>

          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Students
              </p>
              <span className="rounded-xl bg-[#EDF5EF] p-3 text-[#527A5B]">
                <Users size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : totalStudents}
            </h2>
          </div>
        </section>

        {/* Search */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#280A47]">
              Academic Departments
            </h2>
            <p className="mt-1 text-sm text-[#89818E]">
              {filteredDepartments.length} departments found
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49AA9]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search departments..."
              className="h-12 w-full rounded-xl border border-[#EAE4D9] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#70439A] focus:ring-2 focus:ring-[#70439A]/10"
            />
          </div>
        </section>

        {/* Success message */}
        {actionMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
            <CheckCircle2 size={18} />
            {actionMessage}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Department request failed</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Department Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-[22px] border border-[#EEE9F3] bg-white"
              />
            ))}
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-[#DED6E8] bg-white px-6 py-16 text-center">
            <Building2 size={35} className="mx-auto text-[#A99BB5]" />
            <h3 className="mt-4 text-lg font-bold text-[#280A47]">
              No departments found
            </h3>
            <p className="mt-2 text-sm text-[#89818E]">
              {search
                ? "Try another search term."
                : "Create your first department to get started."}
            </p>
            {!search && (
              <button
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#42146D]"
              >
                <Plus size={16} />
                Add Department
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredDepartments.map((department, index) => {
              const tone = departmentColors[index % departmentColors.length];

              return (
                <article
                  key={department.id}
                  className="group rounded-[22px] border border-[#EAE4D9] bg-white p-6 shadow-[0_5px_20px_rgba(40,10,71,0.025)] transition duration-300 hover:-translate-y-1 hover:border-[#D8C8E5] hover:shadow-[0_14px_35px_rgba(40,10,71,0.08)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone.background} ${tone.color}`}
                    >
                      <Building2 size={25} />
                    </span>

                    <span className="rounded-full bg-[#F7F4F8] px-3 py-1.5 text-xs font-bold text-[#89818E]">
                      {department.code || "Department"}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold tracking-tight text-[#342C38]">
                    {department.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#89818E]">
                    {department.description ||
                      "Academic department and its associated programs."}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div
                      className={`rounded-xl border ${tone.border} ${tone.background} p-3`}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#777080]">
                        <BookOpen size={14} />
                        Programs
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-[#342C38]">
                        {department.programCount}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#DCEBDD] bg-[#EDF5EF] p-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#777080]">
                        <Users size={14} />
                        Students
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-[#342C38]">
                        {department.studentCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#F0ECE5] pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#A49AA9]">
                      Associated Programs
                    </p>

                    {department.programs.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {department.programs.slice(0, 3).map((program, i) => (
                          <span
                            key={`${program}-${i}`}
                            className="rounded-lg bg-[#F7F4F8] px-2.5 py-1.5 text-xs font-semibold text-[#70439A]"
                          >
                            {program}
                          </span>
                        ))}

                        {department.programs.length > 3 && (
                          <span className="rounded-lg bg-[#F7F4F8] px-2.5 py-1.5 text-xs font-semibold text-[#89818E]">
                            +{department.programs.length - 3} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#A49AA9]">
                        No programs linked
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-[#F0ECE5] pt-4">
                    <Link
                      href={`/students?departmentId=${encodeURIComponent(
                        department.id
                      )}`}
                      style={{ color: "#FFFFFF" }}
                      className="!text-white flex min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-[#280A47] px-3 py-3 text-sm font-bold transition hover:bg-[#42146D]"
                    >
                      <GraduationCap size={17} className="shrink-0 !text-white" />
                      <span className="!text-white">View Students</span>
                      <ArrowUpRight size={16} className="shrink-0 !text-white" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => openEditModal(department)}
                      title="Edit department"
                      aria-label={`Edit ${department.name}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E8DDF0] bg-[#F8F4FB] text-[#70439A] transition hover:bg-[#EFE5F6]"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingDepartment(department)}
                      title="Delete department"
                      aria-label={`Delete ${department.name}`}
                      disabled={department.programCount > 0}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {department.programCount > 0 && (
                    <p className="mt-2 text-[11px] text-[#A49AA9]">
                      Delete is disabled while programs are linked.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE4D9] pt-5 text-xs text-[#89818E]">
          <span>PI-NC Student Information System</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-bold text-[#70439A] hover:text-[#280A47]"
          >
            Back to Dashboard
            <ArrowUpRight size={13} />
          </Link>
        </footer>
      </div>

      {/* Add / Edit Department Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#180829]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="department-modal-title"
            className="w-full max-w-lg rounded-[24px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#70439A]">
                  Academic Management
                </p>
                <h2
                  id="department-modal-title"
                  className="mt-2 text-2xl font-extrabold text-[#280A47]"
                >
                  {editingDepartment ? "Edit Department" : "Add Department"}
                </h2>
                <p className="mt-1 text-sm text-[#89818E]">
                  {editingDepartment
                    ? "Update the department information below."
                    : "Enter the details to create a new department."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-xl p-2 text-[#89818E] transition hover:bg-[#F5F1F7] hover:text-[#280A47]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="department-name"
                  className="mb-2 block text-sm font-bold text-[#342C38]"
                >
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="department-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Computer Science"
                  className="h-12 w-full rounded-xl border border-[#E5DDEB] bg-white px-4 text-sm text-[#342C38] outline-none transition placeholder:text-[#B3AAB8] focus:border-[#70439A] focus:ring-2 focus:ring-[#70439A]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="department-code"
                  className="mb-2 block text-sm font-bold text-[#342C38]"
                >
                  Department Code <span className="text-red-500">*</span>
                </label>
                <input
                  id="department-code"
                  name="code"
                  type="text"
                  required
                  value={form.code}
                  onChange={handleFormChange}
                  placeholder="e.g. CSE"
                  className="h-12 w-full rounded-xl border border-[#E5DDEB] bg-white px-4 text-sm uppercase text-[#342C38] outline-none transition placeholder:normal-case placeholder:text-[#B3AAB8] focus:border-[#70439A] focus:ring-2 focus:ring-[#70439A]/10"
                />
                <p className="mt-1.5 text-xs text-[#A49AA9]">
                  The code will be saved in uppercase.
                </p>
              </div>

              <div>
                <label
                  htmlFor="department-description"
                  className="mb-2 block text-sm font-bold text-[#342C38]"
                >
                  Description
                </label>
                <textarea
                  id="department-description"
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Briefly describe this department..."
                  className="w-full resize-none rounded-xl border border-[#E5DDEB] bg-white px-4 py-3 text-sm text-[#342C38] outline-none transition placeholder:text-[#B3AAB8] focus:border-[#70439A] focus:ring-2 focus:ring-[#70439A]/10"
                />
              </div>

              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#E5DDEB] px-5 py-3 text-sm font-bold text-[#70439A] transition hover:bg-[#F8F4FB] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#280A47] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#42146D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={16} />
                  {saving
                    ? "Saving..."
                    : editingDepartment
                    ? "Save Changes"
                    : "Create Department"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      
      {/* Delete Confirmation Modal */}
      {deletingDepartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#180829]/55 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-department-title"
            className="w-full max-w-md rounded-[24px] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2
              id="delete-department-title"
              className="mt-5 text-xl font-extrabold text-[#280A47]"
            >
              Delete Department?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#89818E]">
              Are you sure you want to delete{" "}
              <strong className="text-[#342C38]">
                {deletingDepartment.name}
              </strong>
              ? This action cannot be undone.
            </p>

            {deletingDepartment.programCount > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                This department has linked programs and cannot be deleted.
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingDepartment(null)}
                disabled={deleting}
                className="rounded-xl border border-[#E5DDEB] px-5 py-3 text-sm font-bold text-[#70439A] transition hover:bg-[#F8F4FB]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || deletingDepartment.programCount > 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Department"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
