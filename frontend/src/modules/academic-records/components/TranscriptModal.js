
"use client";

import { useMemo } from "react";
import {
  X,
  Printer,
  GraduationCap,
  FileText,
} from "lucide-react";

export default function TranscriptModal({
  isOpen,
  onClose,
  student,
  records = [],
}) {
  const studentRecords = useMemo(() => {
    if (!student) return [];

    return records.filter(
      (record) =>
        record.studentId === student.studentId &&
        record.status === "Published"
    );
  }, [student, records]);

  const transcriptSummary = useMemo(() => {
    const totalMarks = studentRecords.reduce(
      (total, record) => total + Number(record.marks || 0),
      0
    );

    const maximumMarks = studentRecords.reduce(
      (total, record) => total + Number(record.totalMarks || 0),
      0
    );

    const averageGPA =
      studentRecords.length > 0
        ? studentRecords.reduce(
            (total, record) => total + Number(record.gpa || 0),
            0
          ) / studentRecords.length
        : 0;

    const percentage =
      maximumMarks > 0
        ? (totalMarks / maximumMarks) * 100
        : 0;

    return {
      totalMarks,
      maximumMarks,
      averageGPA,
      percentage,
    };
  }, [studentRecords]);

  if (!isOpen || !student) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 print:hidden">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Student Transcript
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Academic performance and published grades.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Printer size={17} />
              Print
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Transcript Content */}
        <div className="transcript-content max-h-[80vh] overflow-y-auto p-6 sm:p-10">

          {/* Institution Header */}
          <div className="border-b-2 border-gray-900 pb-6 text-center">
            <div className="mb-3 flex justify-center">
              <div className="rounded-xl bg-blue-100 p-3">
                <GraduationCap
                  size={34}
                  className="text-blue-700"
                />
              </div>
            </div>

            <h1 className="text-2xl font-bold uppercase tracking-wide text-gray-900">
              Academic Institution
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Official Academic Transcript
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Academic Records Department
            </p>
          </div>

          {/* Student Information */}
          <div className="mt-8">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-700">
              Student Information
            </h3>

            <div className="grid grid-cols-1 gap-5 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">
                  Student Name
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {student.studentName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Student ID
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {student.studentId}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Department
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {student.department}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Academic Year
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {student.academicYear}
                </p>
              </div>
            </div>
          </div>

          {/* Academic Performance */}
          <div className="mt-8">
            <div className="mb-4 flex items-center gap-2">
              <FileText size={18} className="text-blue-600" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700">
                Academic Performance
              </h3>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-[650px] border-collapse text-left">
                <thead>
                  <tr className="bg-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-600">
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Semester</th>
                    <th className="px-4 py-3 text-center">Marks</th>
                    <th className="px-4 py-3 text-center">Percentage</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3 text-center">GPA</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {studentRecords.length > 0 ? (
                    studentRecords.map((record) => {
                      const percentage =
                        Number(record.totalMarks) > 0
                          ? (
                              (Number(record.marks) /
                                Number(record.totalMarks)) *
                              100
                            ).toFixed(1)
                          : "0.0";

                      return (
                        <tr key={record.id}>
                          <td className="px-4 py-4 text-sm font-medium text-gray-900">
                            {record.subject}
                          </td>

                          <td className="px-4 py-4 text-sm text-gray-600">
                            {record.semester}
                          </td>

                          <td className="px-4 py-4 text-center text-sm text-gray-700">
                            {record.marks} / {record.totalMarks}
                          </td>

                          <td className="px-4 py-4 text-center text-sm text-gray-700">
                            {percentage}%
                          </td>

                          <td className="px-4 py-4 text-center text-sm font-bold text-blue-700">
                            {record.grade}
                          </td>

                          <td className="px-4 py-4 text-center text-sm font-semibold text-gray-800">
                            {Number(record.gpa || 0).toFixed(1)}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-gray-500"
                      >
                        No published academic records available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-8">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-700">
              Academic Summary
            </h3>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">
                  Total Subjects
                </p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {studentRecords.length}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">
                  Total Marks
                </p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {studentRecords.length > 0
                    ? `${transcriptSummary.totalMarks}/${transcriptSummary.maximumMarks}`
                    : "-"}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">
                  Percentage
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  {studentRecords.length > 0
                    ? `${transcriptSummary.percentage.toFixed(1)}%`
                    : "-"}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">
                  Average GPA
                </p>
                <p className="mt-2 text-2xl font-bold text-blue-700">
                  {studentRecords.length > 0
                    ? transcriptSummary.averageGPA.toFixed(2)
                    : "-"}
                </p>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="mt-16 grid grid-cols-2 gap-10">
            <div className="border-t border-gray-400 pt-3">
              <p className="text-sm font-semibold text-gray-800">
                Academic Coordinator
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Authorized Signature
              </p>
            </div>

            <div className="border-t border-gray-400 pt-3">
              <p className="text-sm font-semibold text-gray-800">
                Head of Institution
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Authorized Signature
              </p>
            </div>
          </div>

          <p className="mt-12 text-center text-xs text-gray-400">
            This transcript is generated from published academic records.
          </p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }

          body * {
            visibility: hidden;
          }

          .transcript-content,
          .transcript-content * {
            visibility: visible;
          }

          .transcript-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-height: none !important;
            overflow: visible !important;
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
