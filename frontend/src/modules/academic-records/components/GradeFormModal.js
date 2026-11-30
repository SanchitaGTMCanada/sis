
"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Save, GraduationCap } from "lucide-react";

const initialFormData = {
  studentId: "",
  studentName: "",
  department: "",
  semester: "",
  academicYear: "2026-2027",
  subject: "",
  marks: "",
  totalMarks: "100",
  status: "Pending",
};

export default function GradeFormModal({
  isOpen,
  onClose,
  onSave,
  editingRecord,
}) {
  const [formData, setFormData] = useState(initialFormData);
  const [error, setError] = useState("");

  // Load existing record when editing
  useEffect(() => {
    if (isOpen) {
      if (editingRecord) {
        setFormData({
          ...initialFormData,
          ...editingRecord,
          marks: String(editingRecord.marks ?? ""),
          totalMarks: String(editingRecord.totalMarks ?? 100),
          status: editingRecord.status || "Pending",
        });
      } else {
        setFormData(initialFormData);
      }

      setError("");
    }
  }, [isOpen, editingRecord]);

  // Calculate grade and GPA
  const calculatedGrade = useMemo(() => {
    const marks = Number(formData.marks);
    const totalMarks = Number(formData.totalMarks);

    if (
      formData.marks === "" ||
      formData.totalMarks === "" ||
      totalMarks <= 0 ||
      marks < 0 ||
      marks > totalMarks
    ) {
      return { grade: "-", gpa: "0.0", percentage: "0.0" };
    }

    const percentage = (marks / totalMarks) * 100;

    let grade = "F";
    let gpa = 0;

    if (percentage >= 90) {
      grade = "A+";
      gpa = 4.0;
    } else if (percentage >= 80) {
      grade = "A";
      gpa = 3.8;
    } else if (percentage >= 70) {
      grade = "B+";
      gpa = 3.3;
    } else if (percentage >= 60) {
      grade = "B";
      gpa = 3.0;
    } else if (percentage >= 50) {
      grade = "C";
      gpa = 2.5;
    } else if (percentage >= 40) {
      grade = "D";
      gpa = 2.0;
    }

    return {
      grade,
      gpa: gpa.toFixed(1),
      percentage: percentage.toFixed(1),
    };
  }, [formData.marks, formData.totalMarks]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.studentId.trim() ||
      !formData.studentName.trim() ||
      !formData.department.trim() ||
      !formData.semester ||
      !formData.academicYear.trim() ||
      !formData.subject.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const marks = Number(formData.marks);
    const totalMarks = Number(formData.totalMarks);

    if (
      formData.marks === "" ||
      formData.totalMarks === "" ||
      !Number.isFinite(marks) ||
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0 ||
      marks < 0 ||
      marks > totalMarks
    ) {
      setError("Enter valid marks between 0 and the total marks.");
      return;
    }

    onSave({
      ...formData,
      marks,
      totalMarks,
      grade: calculatedGrade.grade,
      gpa: Number(calculatedGrade.gpa),
      percentage: Number(calculatedGrade.percentage),
    });
  };

  if (!isOpen) return null;

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-sm font-medium text-gray-700";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-2.5">
              <GraduationCap size={23} className="text-blue-700" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {editingRecord ? "Edit Academic Grade" : "Add Academic Grade"}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Enter student academic information and grades.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">
            {/* Student Information */}
            <section>
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Student Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Student ID *
                  </label>
                  <input
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder="e.g. STU-2026-001"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Student Name *
                  </label>
                  <input
                    name="studentName"
                    value={formData.studentName}
                    onChange={handleChange}
                    placeholder="Enter student name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Department *
                  </label>
                  <input
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Enter department"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Semester *
                  </label>
                  <select
                    name="semester"
                    value={formData.semester}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select semester</option>
                    {Array.from({ length: 8 }, (_, index) => (
                      <option key={index + 1} value={`Semester ${index + 1}`}>
                        Semester {index + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Academic Year *
                  </label>
                  <input
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                    placeholder="e.g. 2026-2027"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            {/* Subject and Grade */}
            <section>
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Subject and Grade Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Subject *
                  </label>
                  <input
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Enter subject name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Obtained Marks *
                  </label>
                  <input
                    type="number"
                    name="marks"
                    min="0"
                    step="any"
                    value={formData.marks}
                    onChange={handleChange}
                    placeholder="Enter obtained marks"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Total Marks *
                  </label>
                  <input
                    type="number"
                    name="totalMarks"
                    min="1"
                    step="any"
                    value={formData.totalMarks}
                    onChange={handleChange}
                    placeholder="Enter total marks"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* Calculated Grade Preview */}
            <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <h3 className="mb-3 text-sm font-bold text-gray-900">
                Calculated Grade Preview
              </h3>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Percentage</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {calculatedGrade.percentage}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Grade</p>
                  <p className="mt-1 text-xl font-bold text-blue-700">
                    {calculatedGrade.grade}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">GPA</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {calculatedGrade.gpa}
                  </p>
                </div>
              </div>
            </section>

            {/* Publication Status */}
            <section>
              <label className={labelClass}>
                Grade Publication Status *
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Pending">Pending</option>
                <option value="Published">Published</option>
              </select>

              <p className="mt-1.5 text-xs text-gray-400">
                Published grades can be included in student transcripts.
              </p>
            </section>

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Save size={17} />
              {editingRecord ? "Update Grade" : "Save Grade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
