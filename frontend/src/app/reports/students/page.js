"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Users,
  UserCheck,
  UserX,
  Building2,
  GraduationCap,
  Search,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  BookOpen,
  TrendingUp,
  Sparkles,
  Activity,
  ChevronRight,
  Mail,
  Hash,
} from "lucide-react";

import { getStudents, getPrograms, getDepartments } from "@/lib/api";

const COLORS = [
  "#280047",
  "#BF1829",
  "#FAB23D",
  "#4A2865",
  "#8A7198",
  "#B99FC8",
];

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(value || 0);

function StatCard({ title, value, subtitle, icon: Icon, color, bg, index }) {
  return (
    <div className="group relative overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_5px_24px_rgba(40,10,71,0.035)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(40,10,71,0.09)] sm:p-7">
      <div
        className="absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-[0.07] transition-transform duration-500 group-hover:scale-125"
        style={{ backgroundColor: color }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-bold tracking-wide text-[#898096]">
            {title}
          </p>

          <h3 className="mt-4 text-[38px] font-extrabold leading-none tracking-[-1.8px] text-[#280047] sm:text-[42px]">
            {formatNumber(value)}
          </h3>

          <p className="mt-4 text-[12px] font-medium text-[#9991A2]">
            {subtitle}
          </p>
        </div>

        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[19px] transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110"
          style={{ backgroundColor: bg, color }}
        >
          <Icon size={26} strokeWidth={1.8} />
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 h-[4px] w-full"
        style={{ backgroundColor: color, opacity: 0.8 }}
      />

      <span className="absolute bottom-4 right-5 text-[10px] font-extrabold tracking-widest text-[#D9D1E0]">
        0{index + 1}
      </span>
    </div>
  );
}

function SectionHeading({ eyebrow, title, subtitle, icon: Icon }) {
  return (
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-[#F0EAF4] text-[#280047]">
          <Icon size={23} />
        </div>
      )}

      <div>
        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[2px] text-[#8A7198]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-[21px] font-extrabold tracking-tight text-[#280047] sm:text-[23px]">
          {title}
        </h2>

        {subtitle && (
          <p className="mt-1.5 text-[13px] leading-6 text-[#8F8799]">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function DistributionBar({ name, count, percentage, color }) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <span className="text-[14px] font-bold text-[#514858]">
          {name}
        </span>

        <div className="flex items-center gap-2">
          <span className="text-[14px] font-extrabold text-[#280047]">
            {formatNumber(count)}
          </span>
          <span className="text-[11px] font-semibold text-[#A39AAA]">
            {percentage}%
          </span>
        </div>
      </div>

      <div className="h-[11px] overflow-hidden rounded-full bg-[#F1EDF4]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[160px] flex-col items-center justify-center text-center">
      <Users size={34} className="text-[#D8CEDF]" />
      <p className="mt-3 text-[14px] font-semibold text-[#82778E]">
        {message}
      </p>
    </div>
  );
}

export default function StudentAnalyticsPage() {
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [studentResponse, programResponse, departmentResponse] =
        await Promise.all([
          getStudents(),
          getPrograms(),
          getDepartments(),
        ]);

      setStudents(studentResponse.data || []);
      setPrograms(programResponse.data || []);
      setDepartments(departmentResponse.data || []);
    } catch (err) {
      console.error("Student analytics error:", err);
      setError(err.message || "Unable to load student analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const analytics = useMemo(() => {
    const total = students.length;

    const active = students.filter(
      (student) => student.isActive
    ).length;

    const inactive = total - active;

    const programMap = new Map();
    const departmentMap = new Map();
    const genderMap = new Map();

    students.forEach((student) => {
      const programName = student.program?.name || "Unassigned";
      const departmentName =
        student.program?.department?.name || "Unassigned";
      const gender = student.gender || "Not specified";

      programMap.set(
        programName,
        (programMap.get(programName) || 0) + 1
      );

      departmentMap.set(
        departmentName,
        (departmentMap.get(departmentName) || 0) + 1
      );

      genderMap.set(
        gender,
        (genderMap.get(gender) || 0) + 1
      );
    });

    const enrollmentMonths = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        count: 0,
      };
    });

    const monthMap = new Map(
      enrollmentMonths.map((month) => [month.key, month])
    );

    students.forEach((student) => {
      if (!student.admissionDate) return;

      const date = new Date(student.admissionDate);

      if (Number.isNaN(date.getTime())) return;

      const month = monthMap.get(
        `${date.getFullYear()}-${date.getMonth()}`
      );

      if (month) month.count += 1;
    });

    const makeDistribution = (map) =>
      Array.from(map, ([name, count]) => ({
        name,
        count,
        percentage: total
          ? Math.round((count / total) * 100)
          : 0,
      })).sort((a, b) => b.count - a.count);

    return {
      total,
      active,
      inactive,
      programs: makeDistribution(programMap),
      departments: makeDistribution(departmentMap),
      genders: makeDistribution(genderMap),
      enrollmentMonths,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase().trim();

    return students.filter((student) => {
      const name =
        `${student.firstName || ""} ${student.lastName || ""}`.toLowerCase();

      const matchesSearch =
        name.includes(term) ||
        (student.studentNumber || "").toLowerCase().includes(term) ||
        (student.email || "").toLowerCase().includes(term) ||
        (student.program?.name || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && student.isActive) ||
        (statusFilter === "Inactive" && !student.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter]);

  const maxEnrollment = Math.max(
    1,
    ...analytics.enrollmentMonths.map((month) => month.count)
  );

  const currentMonthEnrollment =
    analytics.enrollmentMonths[
      analytics.enrollmentMonths.length - 1
    ]?.count || 0;

  return (
    <main className="min-h-screen bg-[#F7F5F9] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1550px] space-y-8">

        {/* PAGE HEADER */}
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/reports"
              className="mb-5 inline-flex items-center gap-2 text-[13px] font-bold text-[#280047] transition hover:text-[#280A47]"
            >
              <ArrowLeft size={17} />
              Back to Reports
            </Link>

            <div className="mb-2 flex items-center gap-2">
              <span className="h-[3px] w-8 rounded-full bg-[#FAB23D]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[2px] text-[#8A7198]">
                Institutional Insights
              </span>
            </div>

            <h1 className="text-[34px] font-extrabold leading-tight tracking-[-1.5px] text-[#280047] sm:text-[42px]">
              Student Analytics
            </h1>

            <p className="mt-2 max-w-2xl text-[14px] leading-6 text-[#898195] sm:text-[15px]">
              A deeper understanding of your student community, academic
              distribution and enrollment activity.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex h-12 items-center justify-center gap-2 self-start rounded-[14px] border border-[#E8E1EC] bg-white px-5 text-[13px] font-bold text-[#4A2865] shadow-sm transition hover:border-[#CDBBD7] hover:bg-[#FBF9FC] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Analytics
          </button>
        </header>

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[30px] bg-[#280047] px-6 py-9 shadow-[0_18px_50px_rgba(45,16,74,0.16)] sm:px-10 sm:py-11 lg:px-12">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#1C0035] via-[#4A2865] to-[#1C0035]" />

          <div className="absolute -right-24 -top-32 -z-10 h-[370px] w-[370px] rounded-full border border-white/[0.09]" />
          <div className="absolute -right-10 -top-20 -z-10 h-[270px] w-[270px] rounded-full border border-white/[0.10]" />
          <div className="absolute -bottom-40 right-[28%] -z-10 h-[320px] w-[320px] rounded-full border border-[#FAB23D]/20" />
          <div className="absolute right-[18%] top-8 -z-10 h-32 w-32 rounded-full bg-[#FAB23D]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FAB23D]/30 bg-[#FAB23D]/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#FAB23D]">
                <Sparkles size={14} />
                Student Intelligence Dashboard
              </div>

              <h2 className="mt-6 text-[27px] font-extrabold leading-[1.2] tracking-tight text-white sm:text-[36px] lg:text-[40px]">
                Every student.
                <br />
                <span className="text-[#FAB23D]">
                  Every insight.
                </span>
                One clear picture.
              </h2>

              <p className="mt-5 max-w-xl text-[14px] leading-7 text-white/65 sm:text-[15px]">
                Track student population, identify enrollment patterns and
                understand how your academic community is growing.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <div className="rounded-[15px] border border-white/10 bg-white/[0.07] px-5 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                    Total population
                  </p>
                  <p className="mt-1 text-[25px] font-extrabold text-white">
                    {formatNumber(analytics.total)}
                  </p>
                </div>

                <div className="rounded-[15px] border border-white/10 bg-white/[0.07] px-5 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                    New this month
                  </p>
                  <p className="mt-1 text-[25px] font-extrabold text-[#FAB23D]">
                    {formatNumber(currentMonthEnrollment)}
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden h-[190px] w-[190px] shrink-0 items-center justify-center rounded-[38px] border border-white/10 bg-white/[0.05] lg:flex">
              <div className="flex h-[135px] w-[135px] items-center justify-center rounded-[30px] border border-[#FAB23D]/20 bg-[#FAB23D]/10">
                <GraduationCap
                  size={83}
                  strokeWidth={1.15}
                  className="text-[#FAB23D]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-[14px] text-red-700">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button
              onClick={loadData}
              className="ml-auto font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-[24px] border border-[#E8E1EC] bg-white">
            <RefreshCw
              size={32}
              className="animate-spin text-[#280047]"
            />
          </div>
        ) : !error ? (
          <>
            {/* KPI CARDS */}
            <section className="space-y-5">
              <SectionHeading
                eyebrow="At a glance"
                title="Student Population"
                subtitle="Key indicators from your current student database."
                icon={Activity}
              />

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  index={0}
                  title="Total Students"
                  value={analytics.total}
                  subtitle="All registered student records"
                  icon={GraduationCap}
                  color="#280047"
                  bg="#F0EAF4"
                />

                <StatCard
                  index={1}
                  title="Active Students"
                  value={analytics.active}
                  subtitle="Currently active students"
                  icon={UserCheck}
                  color="#42816C"
                  bg="#EAF4EF"
                />

                <StatCard
                  index={2}
                  title="Inactive Students"
                  value={analytics.inactive}
                  subtitle="Currently inactive students"
                  icon={UserX}
                  color="#BB5961"
                  bg="#FBECEE"
                />

                <StatCard
                  index={3}
                  title="Departments"
                  value={departments.length}
                  subtitle="Registered academic departments"
                  icon={Building2}
                  color="#BF1829"
                  bg="#FBF3E5"
                />
              </div>
            </section>

            {/* ENROLLMENT CHART */}
            <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
              <div className="rounded-[26px] border border-[#E8E1EC] bg-white p-6 shadow-[0_5px_24px_rgba(40,10,71,0.035)] sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <SectionHeading
                    eyebrow="Enrollment activity"
                    title="Enrollment Overview"
                    subtitle="Monthly student admissions over the last six months."
                    icon={TrendingUp}
                  />

                  <span className="rounded-full bg-[#F0EAF4] px-4 py-2 text-[11px] font-bold text-[#280047]">
                    Last 6 Months
                  </span>
                </div>

                <div className="mt-9 flex h-[260px] items-end gap-3 sm:gap-6">
                  {analytics.enrollmentMonths.map((month, index) => {
                    const height =
                      (month.count / maxEnrollment) * 175;

                    return (
                      <div
                        key={month.key}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                      >
                        <span className="mb-3 text-[13px] font-extrabold text-[#4A2865]">
                          {month.count}
                        </span>

                        <div className="flex h-[185px] w-full items-end justify-center rounded-t-[13px] bg-[#F7F5F9]">
                          <div
                            className="w-[68%] max-w-[54px] rounded-t-[12px] transition-all duration-500"
                            style={{
                              height: `${Math.max(
                                month.count > 0 ? 10 : 0,
                                height
                              )}px`,
                              background:
                                index === 5
                                  ? "linear-gradient(180deg,#FAB23D,#BF1829)"
                                  : "linear-gradient(180deg,#4A2865,#280047)",
                            }}
                          />
                        </div>

                        <span className="mt-4 text-[12px] font-bold text-[#8F8799]">
                          {month.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-[#8F8799]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#280047]" />
                    Previous months
                    <span className="ml-3 h-2.5 w-2.5 rounded-full bg-[#FAB23D]" />
                    Current month
                  </div>

                  <span className="text-[11px] font-medium text-[#A39AAA]">
                    Based on admission dates
                  </span>
                </div>
              </div>

              {/* DEPARTMENT */}
              <div className="rounded-[26px] border border-[#E8E1EC] bg-white p-6 shadow-[0_5px_24px_rgba(40,10,71,0.035)] sm:p-8">
                <SectionHeading
                  eyebrow="Academic structure"
                  title="Department Distribution"
                  subtitle="Student population across departments."
                  icon={Building2}
                />

                <div className="mt-9 space-y-7">
                  {analytics.departments.length ? (
                    analytics.departments.map((item, index) => (
                      <DistributionBar
                        key={item.name}
                        name={item.name}
                        count={item.count}
                        percentage={item.percentage}
                        color={COLORS[index % COLORS.length]}
                      />
                    ))
                  ) : (
                    <EmptyState message="No department data available." />
                  )}
                </div>
              </div>
            </section>

            {/* PROGRAM AND DEMOGRAPHICS */}
            <section className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-[26px] border border-[#E8E1EC] bg-white p-6 shadow-[0_5px_24px_rgba(40,10,71,0.035)] sm:p-8">
                <SectionHeading
                  eyebrow="Academic programs"
                  title="Program Enrollment"
                  subtitle="How students are distributed across programs."
                  icon={BookOpen}
                />

                <div className="mt-8 space-y-7">
                  {analytics.programs.length ? (
                    analytics.programs.map((item, index) => (
                      <DistributionBar
                        key={item.name}
                        name={item.name}
                        count={item.count}
                        percentage={item.percentage}
                        color={COLORS[index % COLORS.length]}
                      />
                    ))
                  ) : (
                    <EmptyState message="No program enrollment data available." />
                  )}
                </div>
              </div>

              <div className="rounded-[26px] border border-[#E8E1EC] bg-white p-6 shadow-[0_5px_24px_rgba(40,10,71,0.035)] sm:p-8">
                <SectionHeading
                  eyebrow="Student demographics"
                  title="Demographic Overview"
                  subtitle="Distribution based on recorded gender."
                  icon={Users}
                />

                <div className="mt-8 space-y-7">
                  {analytics.genders.length ? (
                    analytics.genders.map((item, index) => (
                      <DistributionBar
                        key={item.name}
                        name={item.name}
                        count={item.count}
                        percentage={item.percentage}
                        color={COLORS[index % COLORS.length]}
                      />
                    ))
                  ) : (
                    <EmptyState message="No demographic data available." />
                  )}
                </div>
              </div>
            </section>

            {/* STUDENT DIRECTORY */}
            <section className="overflow-hidden rounded-[26px] border border-[#E8E1EC] bg-white shadow-[0_5px_24px_rgba(40,10,71,0.035)]">
              <div className="flex flex-col justify-between gap-5 border-b border-[#F0EBF3] p-6 sm:flex-row sm:items-center sm:p-8">
                <div>
                  <div className="mb-2 text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#8A7198]">
                    Student database
                  </div>

                  <h2 className="text-[22px] font-extrabold text-[#280047]">
                    Student Directory
                  </h2>

                  <p className="mt-2 text-[13px] text-[#938A9D]">
                    Search and review registered student information.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <Search
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A69BAD]"
                    />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search students..."
                      className="h-12 w-full rounded-[13px] border border-[#E8E1EC] bg-[#FBF9FC] pl-11 pr-4 text-[13px] font-medium text-[#514858] outline-none transition placeholder:text-[#B2A9B9] focus:border-[#80629A] sm:w-[250px]"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-12 rounded-[13px] border border-[#E8E1EC] bg-[#FBF9FC] px-4 text-[13px] font-semibold text-[#514858] outline-none focus:border-[#80629A]"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8FC] px-6 py-4 sm:px-8">
                <p className="text-[12px] font-medium text-[#8F8799]">
                  Showing{" "}
                  <strong className="text-[#280047]">
                    {filteredStudents.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[#280047]">
                    {students.length}
                  </strong>{" "}
                  students
                </p>

                <Link
                  href="/students"
                  className="inline-flex items-center gap-2 text-[12px] font-extrabold text-[#280047] transition hover:text-[#280047]"
                >
                  Manage Students
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              {filteredStudents.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-[#F7F5F9]">
                      <tr className="text-[11px] font-extrabold uppercase tracking-[1px] text-[#81758D]">
                        <th className="px-7 py-5">Student</th>
                        <th className="px-5 py-5">Student ID</th>
                        <th className="px-5 py-5">Program</th>
                        <th className="px-5 py-5">Department</th>
                        <th className="px-5 py-5">Admission Date</th>
                        <th className="px-7 py-5">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F1EDF4]">
                      {filteredStudents.map((student) => (
                        <tr
                          key={student.id}
                          className="transition-colors hover:bg-[#FBF9FC]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#F0EAF4] text-[13px] font-extrabold text-[#280047]">
                                {`${student.firstName?.[0] || ""}${student.lastName?.[0] || ""}`.toUpperCase()}
                              </div>

                              <div>
                                <p className="text-[14px] font-extrabold text-[#28212F]">
                                  {student.firstName} {student.lastName}
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#9B92A4]">
                                  <Mail size={12} />
                                  {student.email || "No email"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#4A2865]">
                              <Hash size={13} />
                              {student.studentNumber || "—"}
                            </span>
                          </td>

                          <td className="px-5 py-5 text-[13px] font-semibold text-[#62596A]">
                            {student.program?.name || "Unassigned"}
                          </td>

                          <td className="px-5 py-5 text-[13px] font-semibold text-[#62596A]">
                            {student.program?.department?.name || "Unassigned"}
                          </td>

                          <td className="px-5 py-5 text-[13px] font-semibold text-[#81758D]">
                            {student.admissionDate
                              ? new Date(student.admissionDate).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "—"}
                          </td>

                          <td className="px-7 py-5">
                            <span
                              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-extrabold ${
                                student.isActive
                                  ? "bg-[#EAF4EF] text-[#42816C]"
                                  : "bg-[#FBECEE] text-[#BB5961]"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  student.isActive
                                    ? "bg-[#42816C]"
                                    : "bg-[#BB5961]"
                                }`}
                              />
                              {student.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="px-6 py-16">
                  <EmptyState message="No students match your search." />
                </div>
              )}
            </section>

            {/* QUICK NAVIGATION */}
            <section className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  title: "Manage Students",
                  description: "View and update student profiles",
                  href: "/students",
                  icon: Users,
                },
                {
                  title: "Academic Programs",
                  description: "Explore available programs",
                  href: "/programs",
                  icon: BookOpen,
                },
                {
                  title: "Departments",
                  description: "Review academic departments",
                  href: "/departments",
                  icon: Building2,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group flex items-center justify-between gap-4 rounded-[20px] border border-[#E8E1EC] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#CDBBD7] hover:shadow-md"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#F0EAF4] text-[#280047] transition group-hover:bg-[#280047] group-hover:text-white">
                        <Icon size={22} />
                      </div>

                      <div>
                        <h3 className="text-[14px] font-extrabold text-[#28212F]">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-[11px] text-[#958B9F]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={19}
                      className="shrink-0 text-[#B9AFC2] transition group-hover:translate-x-1 group-hover:text-[#280047]"
                    />
                  </Link>
                );
              })}
            </section>
          </>
        ) : null}

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-2 border-t border-[#EAE3EF] pt-6 sm:flex-row sm:items-center">
          <p className="text-[11px] font-semibold text-[#A49AAA]">
            PI-NC · Student Information System
          </p>

          <p className="text-[11px] text-[#A49AAA]">
            Student Analytics · Institutional Reporting
          </p>
        </footer>
      </div>
    </main>
  );
}
