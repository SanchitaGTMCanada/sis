
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Users,
  UserCheck,
  UserX,
  Building2,
  BriefcaseBusiness,
  RefreshCw,
  Search,
  ChevronDown,
  CalendarDays,
  Mail,
  Phone,
  ChartNoAxesCombined,
  GraduationCap,
  Clock3,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  UserRound,
} from "lucide-react";

import { getStaff, getDepartments } from "@/lib/api";

const PURPLE = "#280047";
const PURPLE_DARK = "#1C0035";
const PURPLE_LIGHT = "#4A2865";
const RED = "#BF1829";
const GOLD = "#FAB23D";

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getAvatarColor(name = "") {
  const colors = [
    "bg-[#F0EAF4] text-[#280047]",
    "bg-[#FBEAEC] text-[#BF1829]",
    "bg-[#FFF4DE] text-[#8A5A00]",
    "bg-[#E8E1EC] text-[#4A2865]",
    "bg-[#F7F5F9] text-[#514957]",
  ];

  return colors[(name.charCodeAt(0) || 0) % colors.length];
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[.17em] text-[#4A2865]">
          {eyebrow}
        </p>

        <h2 className="text-xl font-bold tracking-tight text-[#280047] sm:text-2xl">
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-sm leading-6 text-[#817887]">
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
}) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] border border-[#E8E1EC] bg-white p-5 shadow-[0_8px_30px_rgba(40,10,71,.035)] transition duration-300 hover:-translate-y-1 hover:border-[#E8E1EC] hover:shadow-[0_18px_40px_rgba(40,10,71,.08)]">
      <div
        className="absolute -right-9 -top-10 h-32 w-32 rounded-full opacity-50 transition duration-500 group-hover:scale-125"
        style={{ background }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.12em] text-[#817887]">
            {title}
          </p>

          <p className="mt-5 text-3xl font-bold tracking-tight text-[#280047]">
            {value}
          </p>

          <p className="mt-2 text-xs font-medium text-[#817887]">
            {description}
          </p>
        </div>

        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] transition group-hover:rotate-3"
          style={{ color, background }}
        >
          <Icon size={23} strokeWidth={1.8} />
        </span>
      </div>

      <div
        className="absolute bottom-0 left-0 h-[3px] w-full opacity-70"
        style={{ background: color }}
      />
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F7F5F9] text-[#4A2865]">
        <Users size={25} />
      </span>

      <p className="mt-4 text-base font-bold text-[#28212F]">
        No staff records found
      </p>

      <p className="mt-1 max-w-sm text-sm leading-6 text-[#817887]">
        {message}
      </p>
    </div>
  );
}

function DistributionBar({ label, count, total, color, subtitle }) {
  const percentage = total ? (count / total) * 100 : 0;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#28212F]">
            {label}
          </p>

          {subtitle && (
            <p className="mt-1 text-xs text-[#817887]">{subtitle}</p>
          )}
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-bold text-[#280047]">
            {formatNumber(count)}
          </p>

          <p className="text-xs text-[#817887]">
            {percentage.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-[#E8E1EC]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${percentage}%`,
            background: color,
          }}
        />
      </div>
    </div>
  );
}

function MonthBar({ item, maximum }) {
  const height = maximum
    ? Math.max((item.count / maximum) * 100, item.count > 0 ? 5 : 0)
    : 0;

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-end gap-3">
      <span className="text-xs font-bold text-[#28212F]">
        {item.count}
      </span>

      <div className="flex h-36 w-full items-end justify-center rounded-t-xl bg-[#F7F5F9]">
        <div
          className="w-[65%] rounded-t-lg bg-gradient-to-t from-[#280047] to-[#4A2865] transition-all duration-700"
          style={{ height: `${height}%` }}
        />
      </div>

      <span className="text-[11px] font-medium text-[#817887]">
        {item.label}
      </span>
    </div>
  );
}

export default function StaffReportsPage() {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadStaffData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [staffResponse, departmentResponse] = await Promise.all([
        getStaff(),
        getDepartments(),
      ]);

      if (staffResponse?.success === false) {
        throw new Error(
          staffResponse.message || "Unable to load staff records."
        );
      }

      if (departmentResponse?.success === false) {
        throw new Error(
          departmentResponse.message || "Unable to load departments."
        );
      }

      setStaff(Array.isArray(staffResponse?.data) ? staffResponse.data : []);
      setDepartments(
        Array.isArray(departmentResponse?.data)
          ? departmentResponse.data
          : []
      );
    } catch (err) {
      console.error("Staff reports error:", err);
      setError(err.message || "Unable to load staff reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStaffData();
  }, [loadStaffData]);

  const reportData = useMemo(() => {
    const active = staff.filter((item) => item.isActive === true).length;
    const inactive = staff.filter((item) => item.isActive === false).length;

    const departmentCounts = departments.map((department) => {
      const members = staff.filter(
        (item) =>
          String(item.departmentId) === String(department.id)
      );

      return {
        id: department.id,
        name: department.name,
        code: department.code,
        count: members.length,
      };
    });

    const roleCounts = staff.reduce((result, item) => {
      const role = item.staffRole || "Not assigned";
      result[role] = (result[role] || 0) + 1;
      return result;
    }, {});

    const roles = Object.entries(roleCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const joinedRecords = staff.filter((item) => item.joinedDate);

    const now = new Date();

    const joiningMonths = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        count: 0,
      };
    });

    joinedRecords.forEach((item) => {
      const date = new Date(item.joinedDate);

      if (Number.isNaN(date.getTime())) return;

      const month = joiningMonths.find(
        (entry) =>
          entry.year === date.getFullYear() &&
          entry.month === date.getMonth()
      );

      if (month) month.count += 1;
    });

    const maxJoining = Math.max(
      1,
      ...joiningMonths.map((item) => item.count)
    );

    const averageJoining = joinedRecords.length
      ? joinedRecords.reduce((total, item) => {
          return total + new Date(item.joinedDate).getTime();
        }, 0) / joinedRecords.length
      : null;

    const latestJoining = joinedRecords
      .filter((item) => !Number.isNaN(new Date(item.joinedDate).getTime()))
      .sort(
        (a, b) =>
          new Date(b.joinedDate) - new Date(a.joinedDate)
      )
      .slice(0, 5);

    return {
      total: staff.length,
      active,
      inactive,
      departmentCounts,
      roles,
      joiningMonths,
      maxJoining,
      latestJoining,
      joinedRecords: joinedRecords.length,
      averageJoining,
    };
  }, [staff, departments]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staff.filter((item) => {
      const matchesSearch =
        !query ||
        (item.name || "").toLowerCase().includes(query) ||
        (item.email || "").toLowerCase().includes(query) ||
        (item.staffCode || "").toLowerCase().includes(query) ||
        (item.designation || "").toLowerCase().includes(query);

      const matchesDepartment =
        departmentFilter === "All" ||
        String(item.departmentId) === departmentFilter;

      const matchesRole =
        roleFilter === "All" ||
        (item.staffRole || "Not assigned") === roleFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && item.isActive === true) ||
        (statusFilter === "Inactive" && item.isActive === false);

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [staff, search, departmentFilter, roleFilter, statusFilter]);

  const stats = [
    {
      title: "Total Staff",
      value: formatNumber(reportData.total),
      description: "All registered staff members",
      icon: Users,
      color: "#4A2865",
      background: "#F7F5F9",
    },
    {
      title: "Active Staff",
      value: formatNumber(reportData.active),
      description: "Currently active members",
      icon: UserCheck,
      color: "#479675",
      background: "#EAF4EF",
    },
    {
      title: "Inactive Staff",
      value: formatNumber(reportData.inactive),
      description: "Currently inactive members",
      icon: UserX,
      color: "#CE6868",
      background: "#FBECEE",
    },
    {
      title: "Departments",
      value: formatNumber(
        new Set(
          staff
            .filter((item) => item.departmentId != null)
            .map((item) => String(item.departmentId))
        ).size
      ),
      description: "Departments with staff assigned",
      icon: Building2,
      color: "#4A2865",
      background: "#F0EAF4",
    },
  ];

  const roleColors = [
    "#280047",
    "#4A2865",
    "#BF1829",
    "#FAB23D",
    "#6B4A80",
    "#9B7180",
  ];

  return (
    <main className="min-h-screen bg-[#F7F5F9] px-4 py-6 sm:px-6 sm:py-8 xl:px-9">
      <div className="mx-auto max-w-[1550px] space-y-8">

        {/* HEADER */}
        <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <Link
              href="/reports"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#4A2865] transition hover:text-[#280047]"
            >
              <ArrowLeft size={16} />
              Back to Reports & Analytics
            </Link>

            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#4A2865]">
              <span className="h-2 w-2 rounded-full bg-[#FAB23D]" />
              Institutional Reporting
              <span className="text-[#C7BFCB]">/</span>
              Staff
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#280047] sm:text-4xl">
              Staff Reports
              <span className="text-[#FAB23D]">.</span>
            </h1>

            <p className="mt-2 max-w-2xl text-base leading-6 text-[#817887]">
              Understand your workforce, monitor staff distribution and
              review departmental staffing records.
            </p>
          </div>

          <button
            onClick={() => loadStaffData(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#E8E1EC] bg-white px-5 text-sm font-semibold text-[#280047] shadow-sm transition hover:border-[#E8E1EC] hover:bg-[#F7F5F9] disabled:cursor-not-allowed disabled:opacity-50 lg:self-center"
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
              onClick={() => loadStaffData(true)}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-r from-[#280047] via-[#1C0035] to-[#4A2865] p-7 text-white shadow-[0_22px_55px_rgba(40,10,71,.14)] sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-36 h-[370px] w-[370px] rounded-full border border-white/[.08]" />
          <div className="pointer-events-none absolute -right-5 -top-24 h-[270px] w-[270px] rounded-full border border-white/[.08]" />
          <div className="pointer-events-none absolute bottom-[-100px] right-[25%] h-64 w-64 rounded-full bg-[#FAB23D]/[.08] blur-3xl" />

          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FAB23D]/25 bg-[#FAB23D]/10 px-3.5 py-2 text-xs font-bold uppercase tracking-[.14em] text-[#FAB23D]">
                <Sparkles size={14} />
                Workforce Intelligence
              </span>

              <h2 className="mt-6 text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                Your people.
                <br />
                <span className="text-[#E8E1EC]">
                  Your institutional strength.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
                Get a consolidated view of your staff members, employment
                status, organizational roles and departmental distribution.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-4 py-3">
                  <Users size={17} className="text-[#FAB23D]" />
                  <span className="text-sm font-semibold">
                    {formatNumber(reportData.total)} Staff Members
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[.07] px-4 py-3">
                  <CheckCircle2 size={17} className="text-[#A9E3C0]" />
                  <span className="text-sm font-semibold">
                    {formatNumber(reportData.active)} Active
                  </span>
                </div>
              </div>
            </div>

            <div className="hidden h-44 w-44 items-center justify-center rounded-[36px] border border-white/10 bg-white/[.06] shadow-inner lg:flex">
              <div className="flex h-32 w-32 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#FAB23D]/20 to-[#4A2865]/20">
                <Users
                  size={72}
                  strokeWidth={1.3}
                  className="text-[#FAB23D]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SUMMARY CARDS */}
        <section className="space-y-5">
          <SectionHeading
            eyebrow="Workforce overview"
            title="Staff at a Glance"
            description="Key workforce metrics based on registered staff records."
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
              {stats.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </div>
          ) : null}
        </section>

        {!loading && !error && (
          <>
            {/* DISTRIBUTION */}
            <section className="grid gap-5 xl:grid-cols-2">

              {/* DEPARTMENT DISTRIBUTION */}
              <div className="rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_8px_30px_rgba(40,10,71,.035)] sm:p-7">
                <SectionHeading
                  eyebrow="Organizational structure"
                  title="Department-wise Staff"
                  description="Staff strength across registered departments."
                />

                {reportData.departmentCounts.length === 0 ? (
                  <EmptyState message="No departments are available." />
                ) : (
                  <div className="mt-8 space-y-7">
                    {reportData.departmentCounts.map(
                      (department, index) => (
                        <DistributionBar
                          key={department.id}
                          label={department.name}
                          subtitle={department.code || "Department"}
                          count={department.count}
                          total={reportData.total}
                          color={
                            roleColors[index % roleColors.length]
                          }
                        />
                      )
                    )}
                  </div>
                )}

                <div className="mt-7 flex items-center gap-2 border-t border-[#E8E1EC] pt-5 text-xs text-[#817887]">
                  <Building2 size={15} />
                  Staff grouped by their assigned department.
                </div>
              </div>

              {/* ROLE DISTRIBUTION */}
              <div className="rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_8px_30px_rgba(40,10,71,.035)] sm:p-7">
                <SectionHeading
                  eyebrow="Workforce composition"
                  title="Role-wise Distribution"
                  description="Understand the composition of your workforce by role."
                />

                {reportData.roles.length === 0 ? (
                  <EmptyState message="No staff role information is available." />
                ) : (
                  <div className="mt-8 space-y-7">
                    {reportData.roles.map((role, index) => (
                      <DistributionBar
                        key={role.name}
                        label={role.name}
                        subtitle="Staff role"
                        count={role.count}
                        total={reportData.total}
                        color={
                          roleColors[index % roleColors.length]
                        }
                      />
                    ))}
                  </div>
                )}

                <div className="mt-7 flex items-center gap-2 border-t border-[#E8E1EC] pt-5 text-xs text-[#817887]">
                  <BriefcaseBusiness size={15} />
                  Roles are based on the staff records.
                </div>
              </div>
            </section>

            {/* STATUS OVERVIEW */}
            <section className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">

              <div className="rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_8px_30px_rgba(40,10,71,.035)] sm:p-7">
                <SectionHeading
                  eyebrow="Employment status"
                  title="Staff Status Overview"
                  description="Current active and inactive staff records."
                />

                <div className="mt-8 flex items-center gap-6">
                  <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: reportData.total
                        ? `conic-gradient(#479675 0deg ${
                            (reportData.active / reportData.total) * 360
                          }deg, #CE6868 ${
                            (reportData.active / reportData.total) * 360
                          }deg 360deg)`
                        : "#EEE9F1",
                    }}
                  >
                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-2xl font-bold text-[#280047]">
                        {reportData.total
                          ? Math.round(
                              (reportData.active / reportData.total) * 100
                            )
                          : 0}
                        %
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#817887]">
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#479675]" />
                        <p className="text-sm font-semibold text-[#28212F]">
                          Active
                        </p>
                      </div>

                      <p className="mt-1 pl-5 text-xl font-bold text-[#280047]">
                        {formatNumber(reportData.active)}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[#CE6868]" />
                        <p className="text-sm font-semibold text-[#28212F]">
                          Inactive
                        </p>
                      </div>

                      <p className="mt-1 pl-5 text-xl font-bold text-[#280047]">
                        {formatNumber(reportData.inactive)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 rounded-xl bg-[#F7F5F9] p-4">
                  <p className="text-xs leading-6 text-[#817887]">
                    Status distribution is calculated using the
                    active/inactive flag stored in each staff record.
                  </p>
                </div>
              </div>

              {/* JOINING TREND */}
              <div className="rounded-[24px] border border-[#E8E1EC] bg-white p-6 shadow-[0_8px_30px_rgba(40,10,71,.035)] sm:p-7">
                <SectionHeading
                  eyebrow="Recruitment activity"
                  title="Recent Joining Trend"
                  description="Staff joining activity over the last six calendar months."
                  action={
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F5F9] px-3 py-2 text-xs font-semibold text-[#4A2865]">
                      <CalendarDays size={14} />
                      LAST 6 MONTHS
                    </span>
                  }
                />

                <div className="mt-7 flex items-end gap-3 sm:gap-5">
                  {reportData.joiningMonths.map((item) => (
                    <MonthBar
                      key={`${item.year}-${item.month}`}
                      item={item}
                      maximum={reportData.maxJoining}
                    />
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-[#E8E1EC] pt-5 text-xs text-[#817887]">
                  <TrendingUpIcon />
                  Based on recorded joining dates.
                </div>
              </div>
            </section>

            {/* RECENT JOINERS */}
            <section className="overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-white shadow-[0_8px_30px_rgba(40,10,71,.035)]">
              <div className="border-b border-[#E8E1EC] p-6 sm:p-7">
                <SectionHeading
                  eyebrow="Staff activity"
                  title="Recent Staff Joining"
                  description="Latest staff members based on their recorded joining dates."
                  action={
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F5F9] px-3 py-2 text-xs font-semibold text-[#4A2865]">
                      <Users size={14} />
                      LATEST 5
                    </span>
                  }
                />
              </div>

              {reportData.latestJoining.length === 0 ? (
                <EmptyState message="No joining dates are available in the staff records." />
              ) : (
                <div className="divide-y divide-[#E8E1EC]">
                  {reportData.latestJoining.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 px-6 py-5 transition hover:bg-[#F7F5F9] sm:flex-row sm:items-center sm:px-7"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] text-sm font-bold ${getAvatarColor(
                            item.name
                          )}`}
                        >
                          {getInitials(item.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#28212F]">
                            {item.name}
                          </p>

                          <p className="mt-1 truncate text-xs text-[#817887]">
                            {item.staffCode} · {item.designation || "No designation"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                        <span className="rounded-lg bg-[#F7F5F9] px-3 py-1.5 text-xs font-semibold text-[#4A2865]">
                          {item.staffRole || "Role not assigned"}
                        </span>

                        <span className="flex items-center gap-2 text-sm font-semibold text-[#514957]">
                          <CalendarDays size={15} className="text-[#4A2865]" />
                          {formatDate(item.joinedDate)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* STAFF DIRECTORY */}
            <section className="overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-white shadow-[0_8px_30px_rgba(40,10,71,.035)]">
              <div className="border-b border-[#E8E1EC] p-6 sm:p-7">
                <SectionHeading
                  eyebrow="Detailed staff records"
                  title="Staff Directory Report"
                  description="Search and filter your staff records by department, role and status."
                  action={
                    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F5F9] px-3 py-2 text-xs font-semibold text-[#4A2865]">
                      <UserRound size={14} />
                      {filteredStaff.length} RECORDS
                    </span>
                  }
                />

                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_220px_190px_170px]">
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#817887]"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search name, email, staff ID..."
                      className="h-12 w-full rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] pl-11 pr-4 text-sm text-[#28212F] outline-none transition placeholder:text-[#817887] focus:border-[#4A2865] focus:bg-white focus:ring-4 focus:ring-[#4A2865]/[.06]"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={departmentFilter}
                      onChange={(event) =>
                        setDepartmentFilter(event.target.value)
                      }
                      className="h-12 w-full appearance-none rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] px-4 pr-10 text-sm text-[#28212F] outline-none focus:border-[#4A2865]"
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
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#817887]"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={roleFilter}
                      onChange={(event) => setRoleFilter(event.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] px-4 pr-10 text-sm text-[#28212F] outline-none focus:border-[#4A2865]"
                    >
                      <option value="All">All Roles</option>
                      {reportData.roles.map((role) => (
                        <option key={role.name} value={role.name}>
                          {role.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#817887]"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(event) => setStatusFilter(event.target.value)}
                      className="h-12 w-full appearance-none rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] px-4 pr-10 text-sm text-[#28212F] outline-none focus:border-[#4A2865]"
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>

                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#817887]"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead>
                    <tr className="bg-[#F7F5F9] text-xs font-bold uppercase tracking-[.12em] text-[#817887]">
                      <th className="px-7 py-5">Staff Member</th>
                      <th className="px-6 py-5">Department</th>
                      <th className="px-6 py-5">Designation</th>
                      <th className="px-6 py-5">Role</th>
                      <th className="px-6 py-5">Joining Date</th>
                      <th className="px-7 py-5">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStaff.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <EmptyState message="No staff records match your current filters." />
                        </td>
                      </tr>
                    ) : (
                      filteredStaff.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-[#E8E1EC] transition hover:bg-[#F7F5F9]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-sm font-bold ${getAvatarColor(
                                  item.name
                                )}`}
                              >
                                {getInitials(item.name)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#28212F]">
                                  {item.name}
                                </p>

                                <p className="mt-1 truncate text-xs text-[#817887]">
                                  {item.staffCode}
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[#817887]">
                                  <Mail size={12} />
                                  {item.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm font-medium text-[#514957]">
                            {item.department?.name || "—"}
                          </td>

                          <td className="px-6 py-5 text-sm text-[#514957]">
                            {item.designation || "—"}
                          </td>

                          <td className="px-6 py-5">
                            <span className="rounded-lg bg-[#F7F5F9] px-3 py-1.5 text-xs font-semibold text-[#4A2865]">
                              {item.staffRole || "Not assigned"}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm font-medium text-[#514957]">
                            {formatDate(item.joinedDate)}
                          </td>

                          <td className="px-7 py-5">
                            <StatusBadge active={item.isActive === true} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-2 border-t border-[#E8E1EC] bg-[#F7F5F9] px-7 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-[#817887]">
                  Showing{" "}
                  <span className="font-bold text-[#28212F]">
                    {filteredStaff.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-[#28212F]">
                    {staff.length}
                  </span>{" "}
                  staff members
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setDepartmentFilter("All");
                    setRoleFilter("All");
                    setStatusFilter("All");
                  }}
                  className="text-xs font-semibold text-[#4A2865] transition hover:text-[#280047]"
                >
                  Clear all filters
                </button>
              </div>
            </section>

            {/* DATA SOURCE */}
            <div className="flex items-start gap-4 rounded-[20px] border border-[#E8E1EC] bg-white p-5 shadow-[0_5px_20px_rgba(40,10,71,.025)] sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F9] text-[#4A2865]">
                <AlertCircle size={21} />
              </span>

              <div>
                <p className="text-base font-bold text-[#28212F]">
                  About this report
                </p>

                <p className="mt-2 text-sm leading-7 text-[#817887]">
                  Staff information is retrieved from your existing Staff
                  Management API. Department, role, designation, joining date
                  and active status are based on the saved staff records.
                  Joining trends include only records with a valid joining
                  date. No sample staff records are included.
                </p>
              </div>
            </div>
          </>
        )}

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-3 border-t border-[#E8E1EC] pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <GraduationCap size={17} className="text-[#4A2865]" />
            <p className="text-xs font-semibold text-[#8F8496]">
              PI-NC · Student Information System
            </p>
          </div>

          <p className="text-xs text-[#817887]">
            Staff Reporting & Analytics
          </p>
        </footer>
      </div>
    </main>
  );
}

function TrendingUpIcon() {
  return <ChartNoAxesCombined size={15} />;
}
