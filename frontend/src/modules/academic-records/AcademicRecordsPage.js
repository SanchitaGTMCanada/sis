
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  GraduationCap,
  Users,
} from "lucide-react";

import AcademicStats from "./components/AcademicStats";
import GradesTable from "./components/GradesTable";
import GradeFormModal from "./components/GradeFormModal";
import TranscriptModal from "./components/TranscriptModal";

import { academicRecords } from "./data/academicRecordsData";

export default function AcademicRecordsPage() {
  const [records, setRecords] = useState(academicRecords);

  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);

  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Create unique student list
  const students = useMemo(() => {
    const studentMap = new Map();

    records.forEach((record) => {
      if (!record.studentId) return;

      if (!studentMap.has(record.studentId)) {
        studentMap.set(record.studentId, {
          studentId: record.studentId,
          studentName: record.studentName,
          department: record.department,
        });
      }
    });

    return Array.from(studentMap.values());
  }, [records]);

  // Open Add Grade Modal
  const handleAddGrade = () => {
    setEditingRecord(null);
    setIsGradeModalOpen(true);
  };

  // Open Edit Grade Modal
  const handleEditGrade = (record) => {
    setEditingRecord(record);
    setIsGradeModalOpen(true);
  };

  // Save or Update Grade
  const handleSaveGrade = (formData) => {
    if (editingRecord) {
      setRecords((previousRecords) =>
        previousRecords.map((record) =>
          record.id === editingRecord.id
            ? { ...record, ...formData }
            : record
        )
      );
    } else {
      const newRecord = {
        ...formData,
        id: Date.now(),
        status: formData.status || "Pending",
      };

      setRecords((previousRecords) => [
        newRecord,
        ...previousRecords,
      ]);
    }

    setIsGradeModalOpen(false);
    setEditingRecord(null);
  };

  // Close Grade Modal
  const handleCloseGradeModal = () => {
    setIsGradeModalOpen(false);
    setEditingRecord(null);
  };

  // Publish / Unpublish Grade
  const handleToggleGradeStatus = (record) => {
    setRecords((previousRecords) =>
      previousRecords.map((item) =>
        item.id === record.id
          ? {
              ...item,
              status:
                item.status === "Published"
                  ? "Pending"
                  : "Published",
            }
          : item
      )
    );
  };

  // Open Student Transcript
  const handleViewTranscript = (record) => {
    setSelectedStudent(record);
    setIsTranscriptOpen(true);
  };

  // Close Transcript Modal
  const handleCloseTranscript = () => {
    setIsTranscriptOpen(false);
    setSelectedStudent(null);
  };

  return (
    <div className="w-full space-y-8">

      {/* Page Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

        <div>
          {/* Section Label */}
          <div className="mb-3 flex items-center gap-2">
            <GraduationCap
              size={19}
              className="text-[#C52D2D]"
            />

            <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#C52D2D]">
              Academic Management
            </span>
          </div>

          {/* Page Title */}
          <h1 className="text-3xl font-bold tracking-tight text-[#29232E] sm:text-4xl">
            Academic Records
          </h1>

          <p className="mt-2 text-sm text-[#89818D] sm:text-base">
            Manage student grades, academic performance and transcripts.
          </p>
        </div>

        {/* Add Grade Button */}
        <button
          type="button"
          onClick={handleAddGrade}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2D0B49] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#431568] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#2D0B49] focus:ring-offset-2"
        >
          <Plus size={19} />
          Add Academic Grade
        </button>
      </div>

      {/* Academic Statistics */}
      <section>
        <AcademicStats records={records} />
      </section>

      {/* Academic Records Table */}
      <section className="overflow-hidden rounded-[18px] border border-[#EAE1D5] bg-white shadow-sm">

        {/* Table Section Header */}
        <div className="flex flex-col gap-3 border-b border-[#F0EAE2] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <div className="flex items-center gap-2">
              <Users
                size={19}
                className="text-[#2D0B49]"
              />

              <h2 className="text-lg font-bold text-[#29232E]">
                Student Academic Records
              </h2>
            </div>

            <p className="mt-1 text-sm text-[#89818D]">
              Manage grades, publication status and student transcripts.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F2EAF7] px-4 py-2 text-sm font-semibold text-[#65378A]">
            <GraduationCap size={16} />
            {records.length} {records.length === 1 ? "Record" : "Records"}
          </div>
        </div>

        {/* Grades Table */}
        <GradesTable
          records={records}
          onEdit={handleEditGrade}
          onViewTranscript={handleViewTranscript}
          onToggleStatus={handleToggleGradeStatus}
        />
      </section>

      {/* Add / Edit Grade Modal */}
      <GradeFormModal
        isOpen={isGradeModalOpen}
        onClose={handleCloseGradeModal}
        onSave={handleSaveGrade}
        editingRecord={editingRecord}
        students={students}
      />

      {/* Student Transcript Modal */}
      <TranscriptModal
        isOpen={isTranscriptOpen}
        onClose={handleCloseTranscript}
        student={selectedStudent}
        records={records}
      />
    </div>
  );
}
