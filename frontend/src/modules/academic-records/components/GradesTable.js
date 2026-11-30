
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Filter,
  Pencil,
  Eye,
  CheckCircle,
  Clock,
} from "lucide-react";

export default function GradesTable({
  records = [],
  onEdit,
  onViewTranscript,
  onToggleStatus,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("All Semesters");
  const [selectedYear, setSelectedYear] = useState("All Years");
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  // Dynamic semester options
  const semesters = useMemo(
    () => [
      "All Semesters",
      ...new Set(
        records.map((record) => record.semester).filter(Boolean)
      ),
    ],
    [records]
  );

  // Dynamic academic year options
  const academicYears = useMemo(
    () => [
      "All Years",
      ...new Set(
        records.map((record) => record.academicYear).filter(Boolean)
      ),
    ],
    [records]
  );

  // Search and filter records
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !search ||
        record.studentName?.toLowerCase().includes(search) ||
        record.studentId?.toLowerCase().includes(search) ||
        record.department?.toLowerCase().includes(search) ||
        record.subject?.toLowerCase().includes(search);

      const matchesSemester =
        selectedSemester === "All Semesters" ||
        record.semester === selectedSemester;

      const matchesYear =
        selectedYear === "All Years" ||
        record.academicYear === selectedYear;

      const matchesStatus =
        selectedStatus === "All Status" ||
        record.status === selectedStatus;

      return (
        matchesSearch &&
        matchesSemester &&
        matchesYear &&
        matchesStatus
      );
    });
  }, [
    records,
    searchTerm,
    selectedSemester,
    selectedYear,
    selectedStatus,
  ]);

  // Status styles
  const getStatusStyle = (status) => {
    if (status === "Published") {
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }

    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  };

  // Grade styles
  const getGradeStyle = (grade) => {
    if (grade === "A+" || grade === "A") {
      return "text-emerald-700";
    }

    if (grade === "B+" || grade === "B") {
      return "text-blue-700";
    }

    if (grade === "F") {
      return "text-red-600";
    }

    return "text-gray-700";
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedSemester("All Semesters");
    setSelectedYear("All Years");
    setSelectedStatus("All Status");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Table Header */}
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Student Academic Records
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage grades, publication status and student transcripts.
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
          {filteredRecords.length} Records
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4 border-b border-gray-100 p-5">

        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search student, ID, department or subject..."
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

          <div className="relative">
            <Filter
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              value={selectedSemester}
              onChange={(event) =>
                setSelectedSemester(event.target.value)
              }
              className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-700 outline-none focus:border-blue-500"
            >
              {semesters.map((semester) => (
                <option key={semester} value={semester}>
                  {semester}
                </option>
              ))}
            </select>
          </div>

          <select
            value={selectedYear}
            onChange={(event) => setSelectedYear(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
          >
            <option value="All Status">All Status</option>
            <option value="Published">Published</option>
            <option value="Pending">Pending</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Grades Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[1250px] border-collapse text-left">

          <thead>
            <tr className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <th className="px-5 py-4">Student</th>
              <th className="px-5 py-4">Department</th>
              <th className="px-5 py-4">Semester</th>
              <th className="px-5 py-4">Academic Year</th>
              <th className="px-5 py-4">Subject</th>
              <th className="px-5 py-4 text-center">Marks</th>
              <th className="px-5 py-4 text-center">Grade</th>
              <th className="px-5 py-4 text-center">GPA</th>
              <th className="px-5 py-4 text-center">Status</th>
              <th className="px-5 py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {filteredRecords.length > 0 ? (
              filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className="transition hover:bg-gray-50/70"
                >

                  {/* Student */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                        {record.studentName
                          ?.split(" ")
                          .map((name) => name[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                          {record.studentName}
                        </p>

                        <p className="mt-0.5 text-xs text-gray-500">
                          {record.studentId}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {record.department}
                  </td>

                  {/* Semester */}
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {record.semester}
                  </td>

                  {/* Academic Year */}
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {record.academicYear}
                  </td>

                  {/* Subject */}
                  <td className="px-5 py-4 text-sm font-medium text-gray-800">
                    {record.subject}
                  </td>

                  {/* Marks */}
                  <td className="px-5 py-4 text-center">
                    <span className="text-sm font-semibold text-gray-800">
                      {record.marks}
                    </span>

                    <span className="text-xs text-gray-400">
                      {" "}/ {record.totalMarks}
                    </span>
                  </td>

                  {/* Grade */}
                  <td className="px-5 py-4 text-center">
                    <span
                      className={`text-sm font-bold ${getGradeStyle(
                        record.grade
                      )}`}
                    >
                      {record.grade || "-"}
                    </span>
                  </td>

                  {/* GPA */}
                  <td className="px-5 py-4 text-center text-sm font-semibold text-gray-700">
                    {Number(record.gpa || 0).toFixed(1)}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 text-center">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        record.status
                      )}`}
                    >
                      {record.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">

                      {/* View Transcript */}
                      <button
                        type="button"
                        onClick={() => onViewTranscript?.(record)}
                        title="View transcript"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={16} />
                      </button>

                      {/* Edit */}
                      <button
                        type="button"
                        onClick={() => onEdit?.(record)}
                        title="Edit grade"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
                      >
                        <Pencil size={16} />
                      </button>

                      {/* Publish / Unpublish */}
                      <button
                        type="button"
                        onClick={() => onToggleStatus?.(record)}
                        title={
                          record.status === "Published"
                            ? "Unpublish grade"
                            : "Publish grade"
                        }
                        className={`rounded-lg border p-2 transition ${
                          record.status === "Published"
                            ? "border-amber-200 text-amber-600 hover:bg-amber-50"
                            : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                        }`}
                      >
                        {record.status === "Published" ? (
                          <Clock size={16} />
                        ) : (
                          <CheckCircle size={16} />
                        )}
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-3 rounded-full bg-gray-100 p-4">
                      <Search size={22} className="text-gray-400" />
                    </div>

                    <p className="text-sm font-semibold text-gray-800">
                      No academic records found
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Try changing your search or filter criteria.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-4 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Showing {filteredRecords.length} of {records.length} records
        </p>

        <p>
          Published: {records.filter((r) => r.status === "Published").length}
          {" | "}
          Pending: {records.filter((r) => r.status === "Pending").length}
        </p>
      </div>
    </div>
  );
}
