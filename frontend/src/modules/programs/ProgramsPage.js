
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  getPrograms,
  getDepartments,
  createProgram,
  updateProgram,
  deleteProgram,
} from "@/lib/api";

const EMPTY_FORM = {
  name: "",
  code: "",
  durationYears: "",
  departmentId: "",
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProgram, setEditingProgram] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [programResponse, departmentResponse] = await Promise.all([
        getPrograms(),
        getDepartments(),
      ]);

      setPrograms(programResponse.data || []);
      setDepartments(departmentResponse.data || []);
    } catch (err) {
      setError(err.message || "Unable to load programs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddForm = () => {
    setError("");
    setSuccess("");
    setEditingProgram(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (program) => {
    setError("");
    setSuccess("");
    setEditingProgram(program);

    setForm({
      name: program.name || "",
      code: program.code || "",
      durationYears: String(program.durationYears || ""),
      departmentId: String(program.departmentId || ""),
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingProgram(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const programData = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        durationYears: Number(form.durationYears),
        departmentId: Number(form.departmentId),
      };

      if (editingProgram) {
        await updateProgram(editingProgram.id, programData);
        setSuccess("Program updated successfully.");
      } else {
        await createProgram(programData);
        setSuccess("Program created successfully.");
      }

      setShowForm(false);
      setEditingProgram(null);
      setForm(EMPTY_FORM);

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save program.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (program) => {
    const studentCount = program._count?.students ?? 0;
    const admissionCount = program._count?.admissions ?? 0;

    if (studentCount > 0 || admissionCount > 0) {
      setError(
        `Cannot delete "${program.name}". It has ${studentCount} linked student(s) and ${admissionCount} linked admission(s).`
      );
      setSuccess("");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${program.name}" (${program.code})? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(program.id);
      setError("");
      setSuccess("");

      const response = await deleteProgram(program.id);

      setSuccess(response.message || "Program deleted successfully.");

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete program.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredPrograms = programs.filter((program) => {
    const searchText = search.toLowerCase();

    return (
      program.name?.toLowerCase().includes(searchText) ||
      program.code?.toLowerCase().includes(searchText) ||
      program.department?.name?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="min-h-screen bg-[#F8F6FA] p-5 md:p-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Academics</span>
            <span>/</span>
            <span className="font-medium text-[#280A47]">Programs</span>
          </div>

          <h1 className="text-2xl font-bold text-[#280A47] md:text-3xl">
            Academic Programs
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage academic programs and their department assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3B1462]"
        >
          <Plus size={18} />
          Add Program
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto text-red-500 hover:text-red-700"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="text-green-600 hover:text-green-800"
            aria-label="Dismiss success"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Programs</p>
              <h2 className="mt-2 text-3xl font-bold text-[#280A47]">
                {programs.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#F3ECF9] p-3 text-[#280A47]">
              <BookOpen size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Departments</p>
              <h2 className="mt-2 text-3xl font-bold text-[#280A47]">
                {departments.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#FFF5E5] p-3 text-[#D18A24]">
              <BookOpen size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Programs Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#280A47]">All Programs</h2>
            <p className="mt-1 text-xs text-gray-500">
              View and manage registered academic programs.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#280A47]"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-gray-500">
            <Loader2 className="animate-spin" size={20} />
            Loading programs...
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <BookOpen className="mx-auto mb-3 text-gray-300" size={38} />

            <h3 className="font-semibold text-gray-700">
              No programs found
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              {search
                ? "Try another search term."
                : "Add your first academic program to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#FAF8FC] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Program</th>
                  <th className="px-6 py-4 font-semibold">Code</th>
                  <th className="px-6 py-4 font-semibold">Department</th>
                  <th className="px-6 py-4 font-semibold">Duration</th>
                  <th className="px-6 py-4 font-semibold">Students</th>
                  <th className="px-6 py-4 font-semibold">Admissions</th>
                  <th className="px-6 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPrograms.map((program) => (
                  <tr
                    key={program.id}
                    className="transition hover:bg-[#FCFAFD]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">
                        {program.name}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-[#F3ECF9] px-3 py-1.5 text-xs font-semibold text-[#280A47]">
                        {program.code}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {program.department?.name || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {program.durationYears} years
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-700">
                      {program._count?.students ?? 0}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-700">
                      {program._count?.admissions ?? 0}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(program)}
                          title="Edit program"
                          className="rounded-lg p-2 text-[#280A47] transition hover:bg-[#F3ECF9]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(program)}
                          disabled={deletingId === program.id}
                          title="Delete program"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === program.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-500">
          Showing {filteredPrograms.length} of {programs.length} programs
        </div>
      </div>

      {/* Add / Edit Program Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-6">
              <div>
                <h2 className="text-xl font-bold text-[#280A47]">
                  {editingProgram ? "Edit Program" : "Add New Program"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editingProgram
                    ? "Update the academic program details."
                    : "Enter the academic program details."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Program Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Bachelor of Computer Applications"
                  maxLength={150}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#280A47]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Program Code *
                </label>

                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. BCA"
                  maxLength={30}
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm uppercase outline-none focus:border-[#280A47]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Duration (Years) *
                </label>

                <input
                  type="number"
                  name="durationYears"
                  value={form.durationYears}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  placeholder="e.g. 3"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#280A47]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Department *
                </label>

                <select
                  name="departmentId"
                  value={form.departmentId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#280A47]"
                >
                  <option value="">Select Department</option>

                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name} ({department.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || departments.length === 0}
                  className="flex items-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3B1462] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingProgram
                      ? "Update Program"
                      : "Save Program"}
                </button>
              </div>

              {departments.length === 0 && (
                <p className="text-right text-xs text-red-500">
                  Create a department before adding a program.
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
