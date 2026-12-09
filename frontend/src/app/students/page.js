
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Eye,
  X,
  Filter,
  ChevronDown,
  RefreshCw,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import {
  getStudents,
  getPrograms,
  createStudent,
} from "@/lib/api";

const statusStyles = {
  Active: "bg-[#EDF5EF] text-[#527A5B]",
  Inactive: "bg-[#FBECEE] text-[#B02D30]",
};

const emptyForm = {
  studentNumber: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  programId: "",
};

function getStatusFromUrl(status) {
  if (status === "active") return "Active";
  if (status === "inactive") return "Inactive";
  return "All";
}

export default function StudentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <RefreshCw className="animate-spin text-[#280A47]" size={28} />
        </div>
      }
    >
      <StudentsContent />
    </Suspense>
  );
}

function StudentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlStatus = searchParams.get("status");
  const urlDepartmentId = searchParams.get("departmentId");

  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState(() =>
    getStatusFromUrl(urlStatus)
  );

  const [departmentFilter, setDepartmentFilter] = useState(
    urlDepartmentId || "All"
  );

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  // Keep filters synchronized with dashboard URL parameters.
  useEffect(() => {
    setStatusFilter(getStatusFromUrl(urlStatus));
    setDepartmentFilter(urlDepartmentId || "All");
  }, [urlStatus, urlDepartmentId]);

  // Fetch students from backend.
  const loadStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStudents();

      const formattedStudents = (response.data || []).map((student) => ({
        id: student.id,
        studentNumber: student.studentNumber,
        name: `${student.firstName} ${student.lastName}`,
        email: student.email,
        phone: student.phone || "",
        program: student.program?.name || "Not assigned",
        programId: student.programId,
        department: student.program?.department?.name || "Not assigned",
        departmentId: student.program?.department?.id || null,
        status: student.isActive ? "Active" : "Inactive",
      }));

      setStudents(formattedStudents);
    } catch (err) {
      console.error("Failed to load students:", err);
      setError(err.message || "Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch programs for Add Student form.
  const loadPrograms = async () => {
    try {
      const response = await getPrograms();
      setPrograms(response.data || []);
    } catch (err) {
      console.error("Failed to load programs:", err);
    }
  };

  useEffect(() => {
    loadStudents();
    loadPrograms();
  }, []);

  // Build unique department options from student records.
  const departments = useMemo(() => {
    const departmentMap = new Map();

    students.forEach((student) => {
      if (student.departmentId && student.department !== "Not assigned") {
        departmentMap.set(String(student.departmentId), student.department);
      }
    });

    return Array.from(departmentMap.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students]);

  // Search and filter students.
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm) ||
        student.studentNumber.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.program.toLowerCase().includes(searchTerm) ||
        student.department.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" ||
        student.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        String(student.departmentId) === String(departmentFilter);

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [students, search, statusFilter, departmentFilter]);

  // Statistics always show totals, not only filtered records.
  const activeCount = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactiveCount = students.filter(
    (student) => student.status === "Inactive"
  ).length;

  // Current filter heading.
  const activeDepartment = departments.find(
    (department) => department.id === String(departmentFilter)
  );

  const hasActiveFilters =
    statusFilter !== "All" ||
    departmentFilter !== "All" ||
    search.trim() !== "";

  const listingTitle = (() => {
    if (statusFilter !== "All" && activeDepartment) {
      return `${statusFilter} Students - ${activeDepartment.name}`;
    }

    if (statusFilter !== "All") {
      return `${statusFilter} Students`;
    }

    if (activeDepartment) {
      return `${activeDepartment.name} Students`;
    }

    return "All Students";
  })();

  // Update status filter and URL.
  const handleStatusFilter = (value) => {
    setStatusFilter(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value === "All") {
      params.delete("status");
    } else {
      params.set("status", value.toLowerCase());
    }

    const query = params.toString();
    router.replace(query ? `/students?${query}` : "/students", {
      scroll: false,
    });
  };

  // Update department filter and URL.
  const handleDepartmentFilter = (value) => {
    setDepartmentFilter(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value === "All") {
      params.delete("departmentId");
    } else {
      params.set("departmentId", value);
    }

    const query = params.toString();
    router.replace(query ? `/students?${query}` : "/students", {
      scroll: false,
    });
  };

  // Clear all filters.
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setDepartmentFilter("All");
    router.replace("/students", { scroll: false });
  };

  // Form field handler.
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add student to database.
  const handleAddStudent = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setFormError("");

      const firstName = form.firstName.trim();
      const lastName = form.lastName.trim();

      if (!firstName || !lastName) {
        setFormError("Please enter the student's first and last name.");
        return;
      }

      if (!form.programId) {
        setFormError("Please select a program.");
        return;
      }

      const studentData = {
        studentNumber: form.studentNumber.trim(),
        firstName,
        lastName,
        email: form.email.trim(),
        phone: form.phone.trim(),
        programId: Number(form.programId),
      };

      await createStudent(studentData);

      setForm(emptyForm);
      setShowModal(false);

      await loadStudents();
    } catch (err) {
      console.error("Failed to create student:", err);
      setFormError(err.message || "Unable to add student.");
    } finally {
      setSubmitting(false);
    }
  };

  // Close modal.
  const closeModal = () => {
    if (submitting) return;

    setShowModal(false);
    setForm(emptyForm);
    setFormError("");
  };

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8">
      {/* Page heading */}
      <section className="mb-8 flex flex-wrap items-center justify-between gap-4 ">
        <div>
          <div className="mb-2 flex items-center gap-2 text-base font-semibold uppercase tracking-wider text-[#B02D30]">
            <Users size={14} />
            Student Management
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#28212D]">
            Students
          </h1>

          <p className="mt-2 text-sm text-[#89818E]">
            Manage student profiles, enrolment and academic information.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-base font-semibold text-white shadow-lg shadow-[#280A47]/10 transition hover:bg-[#42146D]"
        >
          <Plus size={17} />
          Add Student
        </button>
      </section>

      {/* Statistics */}
      <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Students"
          value={students.length}
          icon={Users}
          color="purple"
        />

        <StatCard
          title="Active Students"
          value={activeCount}
          icon={UserCheck}
          color="green"
        />

        <StatCard
          title="Inactive Students"
          value={inactiveCount}
          icon={UserX}
          color="gold"
        />
      </section>

      {/* Error message */}
      {error && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            onClick={loadStudents}
            className="flex shrink-0 items-center gap-2 font-semibold"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Student table */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE4D9] bg-white shadow-[0_3px_15px_rgba(40,10,71,0.025)]">
        {/* Table header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F0ECE5] p-5 sm:p-6">
          <div>
            <h2 className="text-base font-bold text-[#342C38]">
              {listingTitle}
            </h2>

            <p className="mt-1 text-sm text-[#89818E]">
              {loading
                ? "Loading students..."
                : `${filteredStudents.length} of ${students.length} students`}
            </p>
          </div>

          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            {/* Search */}
            <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#EAE4D9] bg-[#FAF9F7] px-3 sm:w-64 sm:flex-none">
              <Search size={16} className="shrink-0 text-[#938B98]" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students..."
                className="w-full bg-transparent text-base outline-none placeholder:text-[#AAA3AC]"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={14} className="text-[#938B98]" />
                </button>
              )}
            </div>

            {/* Status filter */}
            <div className="relative">
              <Filter
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#938B98]"
              />

              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="h-10 appearance-none rounded-xl border border-[#EAE4D9] bg-white pl-9 pr-8 text-base font-medium outline-none focus:border-[#280A47]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#938B98]"
              />
            </div>

            {/* Department filter */}
            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(e) => handleDepartmentFilter(e.target.value)}
                className="h-10 max-w-full appearance-none rounded-xl border border-[#EAE4D9] bg-white pl-3 pr-8 text-sm font-medium outline-none focus:border-[#280A47]"
              >
                <option value="All">All Departments</option>

                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#938B98]"
              />
            </div>

            {/* Clear filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex h-10 items-center gap-2 rounded-xl border border-[#EAE4D9] px-3 text-sm font-semibold text-[#716B76] transition hover:bg-[#FAF9F7] hover:text-[#280A47]"
              >
                <RotateCcw size={14} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Responsive table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-[#FAF9F7]">
              <tr className="text-sm font-bold uppercase tracking-wider text-[#89818E]">
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Student ID</th>
                <th className="px-6 py-4">Program</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F3F0EB]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <RefreshCw
                        size={24}
                        className="animate-spin text-[#280A47]"
                      />

                      <p className="mt-3 text-sm font-semibold text-[#716B76]">
                        Loading students...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="transition hover:bg-[#FCFBF9]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1EAF7] text-base font-bold text-[#280A47]">
                            {student.name
                              .split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")}
                          </div>

                          <div>
                            <p className="text-base font-bold text-[#342C38]">
                              {student.name}
                            </p>

                            <p className="mt-1 text-sm text-[#89818E]">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-[#716B76]">
                          {student.studentNumber}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-base text-[#716B76]">
                          {student.program}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-base text-[#716B76]">
                          {student.department}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-base font-bold ${statusStyles[student.status]}`}
                        >
                          {student.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() =>
                            router.push(`/students/${student.id}`)
                          }
                          aria-label={`View ${student.name} profile`}
                          title="View Student Profile"
                          className="rounded-lg p-2 text-[#716B76] transition hover:bg-[#F1EAF7] hover:text-[#280A47]"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1EAF7] text-[#280A47]">
                          <Users size={22} />
                        </div>

                        <p className="text-base font-semibold">
                          No students found
                        </p>

                        <p className="mt-1 text-sm text-[#89818E]">
                          Try changing your search or filters.
                        </p>

                        {hasActiveFilters && (
                          <button
                            onClick={clearFilters}
                            className="mt-4 text-sm font-bold text-[#280A47] hover:underline"
                          >
                            Clear all filters
                          </button>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#170626]/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F0ECE5] px-6 py-5">
              <div>
                <h2 className="text-base font-bold">Add New Student</h2>

                <p className="mt-1 text-sm text-[#89818E]">
                  Enter the student's information.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={submitting}
                className="rounded-lg p-2 text-[#89818E] hover:bg-[#F5F2F7] disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleAddStudent}
              className="space-y-5 p-6"
            >
              {/* Student Number */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  Student Number *
                </label>

                <input
                  required
                  name="studentNumber"
                  value={form.studentNumber}
                  onChange={handleFormChange}
                  placeholder="e.g. SIS2026009"
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] px-4 text-base outline-none transition focus:border-[#280A47] focus:ring-2 focus:ring-[#280A47]/10"
                />
              </div>

              {/* First Name */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  First Name *
                </label>

                <input
                  required
                  name="firstName"
                  value={form.firstName}
                  onChange={handleFormChange}
                  placeholder="Enter first name"
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] px-4 text-base outline-none transition focus:border-[#280A47] focus:ring-2 focus:ring-[#280A47]/10"
                />
              </div>

              {/* Last Name */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  Last Name *
                </label>

                <input
                  required
                  name="lastName"
                  value={form.lastName}
                  onChange={handleFormChange}
                  placeholder="Enter last name"
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] px-4 text-base outline-none transition focus:border-[#280A47] focus:ring-2 focus:ring-[#280A47]/10"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  Email Address *
                </label>

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFormChange}
                  placeholder="student@example.com"
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] px-4 text-base outline-none transition focus:border-[#280A47] focus:ring-2 focus:ring-[#280A47]/10"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleFormChange}
                  placeholder="Enter phone number"
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] px-4 text-base outline-none transition focus:border-[#280A47] focus:ring-2 focus:ring-[#280A47]/10"
                />
              </div>

              {/* Program */}
              <div>
                <label className="mb-2 block text-base font-semibold">
                  Program *
                </label>

                <select
                  required
                  name="programId"
                  value={form.programId}
                  onChange={handleFormChange}
                  className="h-11 w-full rounded-xl border border-[#EAE4D9] bg-white px-4 text-base outline-none focus:border-[#280A47]"
                >
                  <option value="">Select a program</option>

                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.name} ({program.code})
                    </option>
                  ))}
                </select>

                {programs.length === 0 && (
                  <p className="mt-2 text-xs text-[#B02D30]">
                    No programs available. Please add a program first.
                  </p>
                )}
              </div>

              {/* Form error */}
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 border-t border-[#F0ECE5] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-xl border border-[#EAE4D9] px-5 py-3 text-sm font-semibold text-[#716B76] hover:bg-[#FAF9F7] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || programs.length === 0}
                  className="flex items-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#42146D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={15} />
                      Add Student
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Statistics card component.
function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    purple: "bg-[#F1EAF7] text-[#280A47]",
    green: "bg-[#EDF5EF] text-[#527A5B]",
    gold: "bg-[#FBF2DF] text-[#A87925]",
  };

  return (
    <div className="rounded-2xl border border-[#EAE4D9] bg-white p-5 shadow-[0_3px_15px_rgba(40,10,71,0.025)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-[#89818E]">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-bold text-[#28212D]">
        {value}
      </h3>
    </div>
  );
}
