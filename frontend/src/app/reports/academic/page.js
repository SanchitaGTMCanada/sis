
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  GraduationCap,
  Layers3,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  ChartNoAxesCombined,
  Sparkles,
  AlertCircle,
  CalendarRange,
  School,
} from "lucide-react";

import {
  getDashboardOverview,
  getPrograms,
  getDepartments,
} from "@/lib/api";

const COLORS = {
  purple: "#280047",
  primary: "#4A2865",
  secondary: "#4A2865",
  lavender: "#9878AA",
  gold: "#FAB23D",
  green: "#479675",
  blue: "#BF1829",
};

function getRecords(response, keys = []) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  for (const key of keys) {
    if (Array.isArray(response?.data?.[key])) {
      return response.data[key];
    }

    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  return [];
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getDepartmentName(program, departments) {
  if (program.department?.name) return program.department.name;
  if (program.departmentName) return program.departmentName;

  const department = departments.find(
    (item) => String(item.id) === String(program.departmentId)
  );

  return department?.name || "Not assigned";
}

function getStudentCount(program) {
  if (typeof program._count?.students === "number") {
    return program._count.students;
  }

  if (Array.isArray(program.students)) {
    return program.students.length;
  }

  return null;
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#4A2865]">
          {eyebrow}
        </p>

        <h2 className="text-xl font-bold tracking-tight text-[#280047] sm:text-2xl">
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-sm leading-6 text-[#928898]">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  background,
  index,
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-[22px] border border-[#E8E1EC] bg-white p-5 shadow-[0_8px_30px_rgba(40,10,71,.035)] transition duration-300 hover:-translate-y-1 hover:border-[#D9C9E1] hover:shadow-[0_18px_40px_rgba(40,10,71,.08)]"
    >
      <div
        className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-50 transition duration-500 group-hover:scale-125"
        style={{ background }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.12em] text-[#9B90A2]">
            {title}
          </p>

          <p className="mt-5 text-3xl font-bold tracking-tight text-[#280047]">
            {value}
          </p>

          <p className="mt-2 text-xs font-medium text-[#A49AA9]">
            {description}
          </p>
        </div>

        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] transition duration-300 group-hover:rotate-3 group-hover:scale-105"
          style={{ color, background }}
        >
          <Icon size={23} strokeWidth={1.8} />
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 h-[3px] w-full opacity-70"
        style={{ background: color }}
      />
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EDF5] text-[#805D96]">
        <Layers3 size={25} />
      </div>

      <p className="mt-4 text-base font-bold text-[#514457]">
        No records found
      </p>

      <p className="mt-1 max-w-sm text-sm leading-6 text-[#928898]">
        {message}
      </p>
    </div>
  );
}

function DepartmentBar({ department, maxPrograms, index }) {
  const percentage = maxPrograms
    ? (department.programCount / maxPrograms) * 100
    : 0;

  const barColors = [
    "#4A2865",
    "#9872B2",
    "#9878AA",
    "#D0B6DF",
    "#BF1829",
    "#479675",
  ];

  const color = barColors[index % barColors.length];

  return (
    <div className="group">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ background: color }}
          />

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#514457]">
              {department.name}
            </p>
            <p className="mt-0.5 text-xs text-[#A095A5]">
              {department.code || "Department"}
            </p>
          </div>
        </div>

        <span className="shrink-0 text-sm font-bold text-[#280047]">
          {formatNumber(department.programCount)}
          <span className="ml-1 text-xs font-medium text-[#A095A5]">
            programs
          </span>
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-[#EEE8F1]">
        <div
          className="h-full rounded-full transition-all duration-700 group-hover:brightness-110"
          style={{
            width: `${percentage}%`,
            background: color,
          }}
        />
      </div>
    </div>
  );
}

function AcademicTermCard({ academicTerm }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-br from-[#280047] via-[#42185E] to-[#63347E] p-6 text-white shadow-[0_18px_45px_rgba(40,10,71,.13)] sm:p-7">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/[.09]" />
      <div className="pointer-events-none absolute -right-4 -top-12 h-48 w-48 rounded-full border border-white/[.07]" />
      <div className="pointer-events-none absolute bottom-0 right-24 h-36 w-36 rounded-full bg-[#FAB23D]/[.06] blur-3xl" />

      <div className="relative">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#FAB23D]">
              <CalendarDays size={16} />
              Academic Calendar
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {academicTerm?.name || "No Active Academic Term"}
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-white/60">
              {academicTerm
                ? "Your institution's currently active academic term."
                : "Create or activate an academic term to display its schedule here."}
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
              academicTerm
                ? "border-[#8AD1A9]/20 bg-[#8AD1A9]/10 text-[#A9E3C0]"
                : "border-white/15 bg-white/10 text-white/70"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {academicTerm ? "Currently Active" : "Not Configured"}
          </span>
        </div>

        <div className="mt-7 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-white/55">
              <CalendarRange size={15} />
              START DATE
            </div>

            <p className="mt-3 text-lg font-bold">
              {academicTerm
                ? formatDate(academicTerm.startDate)
                : "Not available"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-white/55">
              <CalendarDays size={15} />
              END DATE
            </div>

            <p className="mt-3 text-lg font-bold">
              {academicTerm
                ? formatDate(academicTerm.endDate)
                : "Not available"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AcademicReportsPage() {
  const [programs, setPrograms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [academicTerm, setAcademicTerm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  const loadAcademicData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [programResponse, departmentResponse, dashboardResponse] =
        await Promise.all([
          getPrograms(),
          getDepartments(),
          getDashboardOverview(),
        ]);

      if (programResponse?.success === false) {
        throw new Error(
          programResponse.message || "Unable to load academic programs."
        );
      }

      if (departmentResponse?.success === false) {
        throw new Error(
          departmentResponse.message || "Unable to load departments."
        );
      }

      if (dashboardResponse?.success === false) {
        throw new Error(
          dashboardResponse.message || "Unable to load academic dashboard data."
        );
      }

      setPrograms(
        getRecords(programResponse, ["programs", "items"])
      );

      setDepartments(
        getRecords(departmentResponse, ["departments", "items"])
      );

      setAcademicTerm(
        dashboardResponse?.data?.activeAcademicTerm || null
      );
    } catch (err) {
      console.error("Academic reports error:", err);
      setError(err.message || "Unable to load academic reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAcademicData();
  }, [loadAcademicData]);

  const academicData = useMemo(() => {
    const mappedPrograms = programs.map((program) => ({
      ...program,
      departmentDisplay: getDepartmentName(program, departments),
      studentCount: getStudentCount(program),
    }));

    const departmentSummary = departments.map((department) => {
      const departmentPrograms = mappedPrograms.filter(
        (program) =>
          String(program.departmentId) === String(department.id) ||
          program.departmentDisplay === department.name
      );

      const availableStudentCounts = departmentPrograms
        .map((program) => program.studentCount)
        .filter((count) => count !== null);

      const allCountsAvailable =
        departmentPrograms.length > 0 &&
        availableStudentCounts.length === departmentPrograms.length;

      return {
        ...department,
        programCount: departmentPrograms.length,
        studentCount: allCountsAvailable
          ? availableStudentCounts.reduce(
              (total, count) => total + count,
              0
            )
          : null,
      };
    });

    const allProgramStudentCountsAvailable =
      mappedPrograms.length > 0 &&
      mappedPrograms.every((program) => program.studentCount !== null);

    const totalStudentsFromPrograms =
      allProgramStudentCountsAvailable
        ? mappedPrograms.reduce(
            (total, program) => total + program.studentCount,
            0
          )
        : null;

    const durationValues = mappedPrograms
      .map((program) => Number(program.durationYears))
      .filter(
        (duration) => Number.isFinite(duration) && duration > 0
      );

    const averageDuration = durationValues.length
      ? durationValues.reduce((total, duration) => total + duration, 0) /
        durationValues.length
      : null;

    return {
      mappedPrograms,
      departmentSummary,
      totalPrograms: mappedPrograms.length,
      totalDepartments: departments.length,
      totalStudentsFromPrograms,
      averageDuration,
    };
  }, [programs, departments]);

  const filteredPrograms = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return academicData.mappedPrograms.filter((program) => {
      const matchesDepartment =
        selectedDepartment === "All" ||
        String(program.departmentId) === selectedDepartment ||
        program.departmentDisplay === selectedDepartment;

      const matchesSearch =
        !searchValue ||
        String(program.name || "").toLowerCase().includes(searchValue) ||
        String(program.code || "").toLowerCase().includes(searchValue) ||
        program.departmentDisplay.toLowerCase().includes(searchValue);

      return matchesDepartment && matchesSearch;
    });
  }, [academicData.mappedPrograms, search, selectedDepartment]);

  const maxPrograms = Math.max(
    1,
    ...academicData.departmentSummary.map(
      (department) => department.programCount
    )
  );

  const stats = [
    {
      title: "Total Programs",
      value: formatNumber(academicData.totalPrograms),
      description: "Registered academic programs",
      icon: BookOpen,
      color: "#4A2865",
      background: "#F2EDF5",
    },
    {
      title: "Departments",
      value: formatNumber(academicData.totalDepartments),
      description: "Academic departments",
      icon: Building2,
      color: "#BF1829",
      background: "#F8EEF0",
    },
    {
      title: "Average Duration",
      value:
        academicData.averageDuration === null
          ? "—"
          : `${academicData.averageDuration.toFixed(1)} yrs`,
      description: "Average program duration",
      icon: Clock3,
      color: "#D99A35",
      background: "#FBF3E5",
    },
    {
      title: "Enrolled Students",
      value:
        academicData.totalStudentsFromPrograms === null
          ? "—"
          : formatNumber(academicData.totalStudentsFromPrograms),
      description: "Where program counts are available",
      icon: GraduationCap,
      color: "#B27C28",
      background: "#FBF3E5",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F5F9] px-4 py-6 sm:px-6 sm:py-8 xl:px-9">
      <div className="mx-auto max-w-[1550px] space-y-8">

        {/* PAGE HEADER */}
        <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <Link
              href="/reports"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#8B719B] transition hover:text-[#280047]"
            >
              <ArrowLeft size={16} />
              Back to Reports & Analytics
            </Link>

            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#4A2865]">
              <span className="h-2 w-2 rounded-full bg-[#FAB23D]" />
              Institutional Reporting
              <span className="text-[#C7BFCB]">/</span>
              Academic
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#280047] sm:text-4xl">
              Academic Reports
              <span className="text-[#FAB23D]">.</span>
            </h1>

            <p className="mt-2 max-w-2xl text-base leading-6 text-[#898090]">
              A complete overview of academic programs, departments and
              institutional academic structure.
            </p>
          </div>

          <button
            onClick={() => loadAcademicData(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#E8E1EC] bg-white px-5 text-sm font-semibold text-[#4A2865] shadow-sm transition hover:border-[#C9B8D2] hover:bg-[#FBF8FD] disabled:cursor-not-allowed disabled:opacity-50 lg:self-center"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </span>

            <button
              onClick={() => loadAcademicData(true)}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-r from-[#280047] via-[#42185E] to-[#63347E] p-7 text-white shadow-[0_22px_55px_rgba(40,10,71,.14)] sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-36 h-[370px] w-[370px] rounded-full border border-white/[.08]" />
          <div className="pointer-events-none absolute -right-5 -top-24 h-[270px] w-[270px] rounded-full border border-white/[.08]" />
          <div className="pointer-events-none absolute bottom-[-100px] right-[25%] h-64 w-64 rounded-full bg-[#FAB23D]/[.08] blur-3xl" />

          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FAB23D]/25 bg-[#FAB23D]/10 px-3.5 py-2 text-xs font-bold uppercase tracking-[.14em] text-[#FAB23D]">
                <Sparkles size={14} />
                Academic Intelligence
              </span>

              <h2 className="mt-6 text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                Your institution.
                <br />
                <span className="text-[#E6D7F0]">
                  Your academic overview.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                Monitor your academic structure, explore program distribution
                and review the information that supports institutional planning.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-4 py-3">
                  <BookOpen size={17} className="text-[#FAB23D]" />
                  <span className="text-sm font-semibold">
                    {formatNumber(academicData.totalPrograms)} Programs
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-4 py-3">
                  <Building2 size={17} className="text-[#E8DCEC]" />
                  <span className="text-sm font-semibold">
                    {formatNumber(academicData.totalDepartments)} Departments
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden h-44 w-44 items-center justify-center rounded-[36px] border border-white/10 bg-white/[.06] shadow-inner lg:flex">
              <div className="flex h-32 w-32 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#FAB23D]/20 to-[#9878AA]/20">
                <GraduationCap
                  size={78}
                  strokeWidth={1.2}
                  className="text-[#FAB23D]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SUMMARY CARDS */}
        <section className="space-y-5">
          <SectionHeading
            eyebrow="Institutional overview"
            title="Academic at a Glance"
            description="Your key academic metrics, updated from the SIS database."
          />

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-[155px] animate-pulse rounded-[22px] bg-white"
                />
              ))}
            </div>
          ) : !error ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item, index) => (
                <StatCard
                  key={item.title}
                  {...item}
                  index={index}
                />
              ))}
            </div>
          ) : null}
        </section>

        {!loading && !error && (
          <>
            {/* TERM AND DEPARTMENT DISTRIBUTION */}
            <section className="grid gap-5 xl:grid-cols-[1.05fr_.95fr]">
              <AcademicTermCard academicTerm={academicTerm} />

              <div className="rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_8px_30px_rgba(40,10,71,.035)] sm:p-7">
                <SectionHeading
                  eyebrow="Academic structure"
                  title="Department Distribution"
                  description="Programs registered under each department."
                />

                {academicData.departmentSummary.length === 0 ? (
                  <EmptyState message="Add departments to see the distribution." />
                ) : (
                  <div className="mt-7 space-y-6">
                    {academicData.departmentSummary.map(
                      (department, index) => (
                        <DepartmentBar
                          key={department.id}
                          department={department}
                          maxPrograms={maxPrograms}
                          index={index}
                        />
                      )
                    )}
                  </div>
                )}

                <div className="mt-7 flex items-center gap-2 border-t border-[#E8E1EC] pt-5 text-xs text-[#A095A5]">
                  <ChartNoAxesCombined size={15} />
                  <span>
                    Distribution is based on registered program counts.
                  </span>
                </div>
              </div>
            </section>

            {/* PROGRAM REPORT */}
            <section className="overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-white shadow-[0_8px_30px_rgba(40,10,71,.035)]">
              <div className="border-b border-[#E8E1EC] p-6 sm:p-7">
                <SectionHeading
                  eyebrow="Detailed academic records"
                  title="Academic Programs"
                  description="Search, filter and review your institution's registered programs."
                  action={
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F2EDF5] px-4 py-2 text-xs font-bold text-[#805D96]">
                      <BookOpen size={14} />
                      {academicData.totalPrograms} PROGRAMS
                    </span>
                  }
                />

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A095A5]"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search by program name, code or department..."
                      className="h-12 w-full rounded-xl border border-[#E8E1EC] bg-[#FBFAFC] pl-11 pr-4 text-sm text-[#514457] outline-none transition placeholder:text-[#B2A9B8] focus:border-[#4A2865] focus:bg-white focus:ring-4 focus:ring-[#4A2865]/[.06]"
                    />
                  </div>

                  <div className="relative sm:w-[230px]">
                    <select
                      value={selectedDepartment}
                      onChange={(event) =>
                        setSelectedDepartment(event.target.value)
                      }
                      className="h-12 w-full appearance-none rounded-xl border border-[#E8E1EC] bg-[#FBFAFC] px-4 pr-10 text-sm font-medium text-[#514457] outline-none transition focus:border-[#4A2865] focus:ring-4 focus:ring-[#4A2865]/[.06]"
                    >
                      <option value="All">All Departments</option>

                      {departments.map((department) => (
                        <option
                          key={department.id}
                          value={String(department.id)}
                        >
                          {department.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#9A8FA0]"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="bg-[#F7F5F9] text-xs font-bold uppercase tracking-[.12em] text-[#9A8FA0]">
                      <th className="px-7 py-5">Program</th>
                      <th className="px-6 py-5">Program Code</th>
                      <th className="px-6 py-5">Department</th>
                      <th className="px-6 py-5 text-center">Duration</th>
                      <th className="px-7 py-5 text-right">Students</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPrograms.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <EmptyState message="No programs match your search or selected department." />
                        </td>
                      </tr>
                    ) : (
                      filteredPrograms.map((program) => (
                        <tr
                          key={program.id}
                          className="border-t border-[#EEE8F1] transition hover:bg-[#FBFAFC]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#F2EDF5] text-[#4A2865]">
                                <BookOpen size={19} />
                              </span>

                              <div>
                                <p className="text-sm font-bold text-[#514457]">
                                  {program.name || "Unnamed Program"}
                                </p>

                                <p className="mt-1 text-xs text-[#A095A5]">
                                  Academic Program
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            <span className="rounded-lg bg-[#F7F5F9] px-3 py-1.5 text-xs font-semibold text-[#805D96]">
                              {program.code || "—"}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm font-medium text-[#766A7E]">
                            {program.departmentDisplay}
                          </td>

                          <td className="px-6 py-5 text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF3E5] px-3 py-1.5 text-xs font-bold text-[#B27C28]">
                              <Clock3 size={13} />
                              {program.durationYears
                                ? `${program.durationYears} ${
                                    Number(program.durationYears) === 1
                                      ? "Year"
                                      : "Years"
                                  }`
                                : "—"}
                            </span>
                          </td>

                          <td className="px-7 py-5 text-right text-base font-bold text-[#280047]">
                            {program.studentCount === null
                              ? "—"
                              : formatNumber(program.studentCount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-2 border-t border-[#E8E1EC] bg-[#F7F5F9] px-7 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-[#928898]">
                  Showing{" "}
                  <span className="font-bold text-[#514457]">
                    {filteredPrograms.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-[#514457]">
                    {academicData.totalPrograms}
                  </span>{" "}
                  programs
                </p>

                <span className="flex items-center gap-2 text-xs font-semibold text-[#479675]">
                  <CheckCircle2 size={14} />
                  Live database records
                </span>
              </div>
            </section>

            {/* DEPARTMENT SUMMARY */}
            <section className="overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-white shadow-[0_8px_30px_rgba(40,10,71,.035)]">
              <div className="border-b border-[#E8E1EC] p-6 sm:p-7">
                <SectionHeading
                  eyebrow="Institutional structure"
                  title="Department Overview"
                  description="A consolidated view of registered departments and their academic programs."
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="bg-[#F7F5F9] text-xs font-bold uppercase tracking-[.12em] text-[#9A8FA0]">
                      <th className="px-7 py-5">Department</th>
                      <th className="px-6 py-5">Department Code</th>
                      <th className="px-6 py-5 text-right">Programs</th>
                      <th className="px-7 py-5 text-right">Students</th>
                    </tr>
                  </thead>

                  <tbody>
                    {academicData.departmentSummary.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <EmptyState message="No departments have been registered yet." />
                        </td>
                      </tr>
                    ) : (
                      academicData.departmentSummary.map((department) => (
                        <tr
                          key={department.id}
                          className="border-t border-[#EEE8F1] transition hover:bg-[#FBFAFC]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EEF0] text-[#BF1829]">
                                <Building2 size={19} />
                              </span>

                              <span className="text-sm font-bold text-[#514457]">
                                {department.name}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm font-medium text-[#766A7E]">
                            {department.code || "—"}
                          </td>

                          <td className="px-6 py-5 text-right text-base font-bold text-[#280047]">
                            {formatNumber(department.programCount)}
                          </td>

                          <td className="px-7 py-5 text-right text-base font-bold text-[#280047]">
                            {department.studentCount === null
                              ? "—"
                              : formatNumber(department.studentCount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* DATA NOTE */}
            <div className="flex items-start gap-4 rounded-[20px] border border-[#E8E1EC] bg-white p-5 shadow-[0_5px_20px_rgba(40,10,71,.025)] sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2EDF5] text-[#805D96]">
                <AlertCircle size={21} />
              </span>

              <div>
                <p className="text-base font-bold text-[#514457]">
                  About this report
                </p>

                <p className="mt-2 text-sm leading-7 text-[#928898]">
                  Program and department information comes from your existing
                  SIS APIs. The active academic term comes from the dashboard
                  overview. Student counts appear only when the Programs API
                  provides student relations or counts. A dash indicates that
                  the relevant count is not available in the current API response.
                </p>
              </div>
            </div>
          </>
        )}

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-3 border-t border-[#E8E1EC] pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <School size={16} className="text-[#4A2865]" />
            <p className="text-xs font-semibold text-[#8F8496]">
              PI-NC · Student Information System
            </p>
          </div>

          <p className="text-xs text-[#A095A5]">
            Academic Reporting & Analytics
          </p>
        </footer>
      </div>
    </main>
  );
}
