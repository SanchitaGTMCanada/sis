"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  GraduationCap,
  RefreshCw,
  Sparkles,
  Users,
  UserRoundCog,
  UserCheck,
  UserX,
  PieChart,
  AlertCircle,
} from "lucide-react";

import { getDashboardOverview } from "@/lib/api";

const COLORS = {
  purple: "#280047",
  purpleDark: "#1C0035",
  purpleLight: "#4A2865",
  red: "#BF1829",
  gold: "#FAB23D",
  background: "#F7F5F9",
  border: "#E8E1EC",
  text: "#28212F",
  muted: "#817887",
};

const ADMISSION_STATES = [
  { key: "PENDING", label: "Pending", color: COLORS.gold },
  { key: "UNDER_REVIEW", label: "Under Review", color: "#6482A8" },
  { key: "APPROVED", label: "Approved", color: "#479675" },
  { key: "REJECTED", label: "Rejected", color: COLORS.red },
  { key: "WAITLISTED", label: "Waitlisted", color: COLORS.purpleLight },
];

const REPORT_CATEGORIES = [
  {
    title: "Student Analytics",
    subtitle: "Student population & enrolment",
    description:
      "Explore student enrolment, demographics, active status and department distribution.",
    href: "/reports/students",
    icon: Users,
    color: COLORS.purple,
    background: "#F0EAF4",
    number: "01",
    reports: [
      "Student Enrolment",
      "Student Demographics",
      "Student Status",
      "Department-wise Students",
      "Enrolment Trends",
    ],
  },
  {
    title: "Admissions Reports",
    subtitle: "Application performance",
    description:
      "Monitor application volume, admission decisions and the application pipeline.",
    href: "/reports/admissions",
    icon: ClipboardList,
    color: COLORS.red,
    background: "#FBEDEF",
    number: "02",
    reports: [
      "Application Summary",
      "Admission Status",
      "Approved & Rejected",
      "Waitlisted Applications",
      "Program-wise Applications",
    ],
  },
  {
    title: "Academic Reports",
    subtitle: "Programs & departments",
    description:
      "Review program enrolment, department strength and academic term information.",
    href: "/reports/academic",
    icon: BookOpen,
    color: COLORS.purpleLight,
    background: "#F0ECF3",
    number: "03",
    reports: [
      "Program Enrolment",
      "Department Summary",
      "Program Comparison",
      "Academic Term Overview",
      "Program Duration",
    ],
  },
  {
    title: "Staff Reports",
    subtitle: "Institutional workforce",
    description:
      "Understand staff strength, employment status and department distribution.",
    href: "/reports/staff",
    icon: UserRoundCog,
    color: "#705B7D",
    background: "#F1EDF3",
    number: "04",
    reports: [
      "Staff Directory",
      "Staff Status",
      "Department-wise Staff",
      "Staff Designation",
      "Staff Joining Report",
    ],
  },
];

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.19em] text-[#8A7198]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-[23px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[26px]">
          {title}
        </h2>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-[#817887]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function StatCard({ title, value, description, icon: Icon, color, soft }) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] border border-[#E8E1EC] bg-white p-5 shadow-[0_8px_25px_rgba(40,0,71,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_15px_32px_rgba(40,0,71,.09)] sm:p-6">
      <div
        className="absolute -right-8 -top-9 h-28 w-28 rounded-full opacity-70 transition duration-500 group-hover:scale-125"
        style={{ background: soft }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#817887]">
            {title}
          </p>
          <p className="mt-4 text-[37px] font-extrabold leading-none tracking-[-.06em] text-[#280047] sm:text-[42px]">
            {formatNumber(value)}
          </p>
          <p className="mt-3 text-[11px] font-medium text-[#817887]">
            {description}
          </p>
        </div>
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px]"
          style={{ background: soft, color }}
        >
          <Icon size={22} strokeWidth={1.9} />
        </span>
      </div>
      <span
        className="absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-500 group-hover:w-full"
        style={{ background: color }}
      />
    </div>
  );
}

function ReportCategoryCard({ category }) {
  const Icon = category.icon;

  return (
    <Link
      href={category.href}
      className="group relative flex h-full flex-col overflow-hidden rounded-[25px] border border-[#E8E1EC] bg-white p-6 shadow-[0_10px_30px_rgba(40,0,71,.045)] transition duration-300 hover:-translate-y-1 hover:border-[#CDBBD7] hover:shadow-[0_20px_40px_rgba(40,0,71,.10)] sm:p-7"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full opacity-70 transition duration-500 group-hover:scale-125"
        style={{ background: category.background }}
      />
      <div className="relative flex items-center justify-between">
        <span
          className="flex h-[58px] w-[58px] items-center justify-center rounded-[19px]"
          style={{ background: category.background, color: category.color }}
        >
          <Icon size={26} strokeWidth={1.8} />
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E1EC] bg-white text-[#8A7D91] transition group-hover:border-[#280047] group-hover:bg-[#280047] group-hover:text-white">
          <ArrowUpRight size={17} />
        </span>
      </div>

      <div className="relative mt-7">
        <p
          className="text-[10px] font-extrabold uppercase tracking-[.16em]"
          style={{ color: category.color }}
        >
          {category.subtitle}
        </p>
        <h3 className="mt-2 text-[23px] font-extrabold tracking-[-.045em] text-[#280047]">
          {category.title}
        </h3>
        <p className="mt-2 min-h-[48px] text-[13px] leading-6 text-[#817887]">
          {category.description}
        </p>
      </div>

      <div className="relative mt-6 border-t border-[#EEE9F0] pt-5">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#817887]">
            Report coverage
          </p>
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-extrabold"
            style={{ background: category.background, color: category.color }}
          >
            {category.reports.length} reports
          </span>
        </div>
        <div className="space-y-3">
          {category.reports.map((report) => (
            <div
              key={report}
              className="flex items-center justify-between gap-2 text-[12px] font-medium text-[#62596A]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <FileText size={14} className="shrink-0" style={{ color: category.color }} />
                <span>{report}</span>
              </span>
              <ChevronRight
                size={14}
                className="shrink-0 text-[#B8AEBE] transition group-hover:translate-x-1"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-auto pt-7">
        <div
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-[12px] font-extrabold transition"
          style={{ background: category.background, color: category.color }}
        >
          Explore Reports
          <ArrowUpRight size={15} />
        </div>
      </div>
      <span
        className="absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-500 group-hover:w-full"
        style={{ background: category.color }}
      />
    </Link>
  );
}

function AdmissionOverview({ admissions }) {
  const total = ADMISSION_STATES.reduce(
    (sum, item) => sum + Number(admissions?.[item.key] || 0),
    0
  );

  return (
    <section className="rounded-[25px] border border-[#E8E1EC] bg-white p-6 shadow-[0_10px_30px_rgba(40,0,71,.045)] sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#BF1829]">
            Admissions snapshot
          </p>
          <h3 className="text-[21px] font-extrabold tracking-[-.04em] text-[#280047]">
            Application pipeline
          </h3>
          <p className="mt-1 text-[12px] text-[#817887]">
            Current application status distribution
          </p>
        </div>
        <Link
          href="/reports/admissions"
          className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#4A2865] hover:text-[#BF1829]"
        >
          Full report
          <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-5 rounded-[20px] bg-gradient-to-r from-[#F7F3F9] to-[#FFF8EA] p-5">
        <div className="flex h-[62px] w-[62px] items-center justify-center rounded-[18px] bg-white text-[#BF1829] shadow-sm">
          <ClipboardList size={28} />
        </div>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#817887]">
            Total applications
          </p>
          <p className="mt-1 text-[36px] font-extrabold leading-none tracking-[-.06em] text-[#280047]">
            {formatNumber(total)}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {ADMISSION_STATES.map((item) => {
          const count = Number(admissions?.[item.key] || 0);
          const percentage = total ? (count / total) * 100 : 0;
          return (
            <div key={item.key}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[12px] font-bold text-[#62596A]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                  {item.label}
                </span>
                <span className="text-[13px] font-extrabold tabular-nums text-[#280047]">
                  {formatNumber(count)}
                  <span className="ml-2 text-[10px] font-semibold text-[#817887]">
                    {percentage.toFixed(1)}%
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#F0ECF2]">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${percentage}%`, background: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function ReportsPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadReports = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");
      const response = await getDashboardOverview();

      if (!response?.success) {
        throw new Error("The reports API returned an unsuccessful response.");
      }

      setDashboardData(response.data || {});
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Reports overview error:", err);
      setError(err.message || "Unable to load reports data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const statistics = dashboardData?.statistics || {};
  const admissions = dashboardData?.admissions || {};

  const admissionTotal = useMemo(
    () =>
      ADMISSION_STATES.reduce(
        (sum, item) => sum + Number(admissions?.[item.key] || 0),
        0
      ),
    [admissions]
  );

  const stats = [
    {
      title: "Total Students",
      value: statistics.totalStudents,
      description: "Registered student profiles",
      icon: GraduationCap,
      color: COLORS.purple,
      soft: "#F0EAF4",
    },
    {
      title: "Active Students",
      value: statistics.activeStudents,
      description: "Currently active students",
      icon: UserCheck,
      color: "#42816C",
      soft: "#EAF4EF",
    },
    {
      title: "Inactive Students",
      value: statistics.inactiveStudents,
      description: "Inactive student profiles",
      icon: UserX,
      color: COLORS.red,
      soft: "#FBEDEF",
    },
    {
      title: "Total Admissions",
      value: admissionTotal,
      description: "Recorded applications",
      icon: ClipboardList,
      color: COLORS.gold,
      soft: "#FFF5DF",
    },
    {
      title: "Academic Programs",
      value: statistics.totalPrograms,
      description: "Programs offered",
      icon: BookOpen,
      color: COLORS.purpleLight,
      soft: "#F0ECF3",
    },
    {
      title: "Departments",
      value: statistics.totalDepartments,
      description: "Academic departments",
      icon: Building2,
      color: "#705B7D",
      soft: "#F1EDF3",
    },
  ];

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,#F1EBF5_0%,#F7F5F9_48%,#FFF9ED_100%)] px-4 py-6 sm:px-6 sm:py-8 xl:px-9">
      <div className="mx-auto max-w-[1550px] space-y-8">
        {/* PAGE HEADER */}
        <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#806A8D]">
              <span className="h-2 w-2 rounded-full bg-[#FAB23D]" />
              Administration
              <span className="text-[#C7BFCB]">/</span>
              Reports & Analytics
            </div>
            <h1 className="text-[34px] font-extrabold leading-tight tracking-[-.06em] text-[#280047] sm:text-[43px]">
              Reports & Analytics
              <span className="text-[#BF1829]">.</span>
            </h1>
            <p className="mt-2 max-w-2xl text-[14px] leading-6 text-[#817887]">
              One reporting workspace for student, admissions, academic and
              staff information across your institution.
            </p>
          </div>

          <button
            onClick={() => loadReports(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#E8E1EC] bg-white px-5 text-[12px] font-extrabold text-[#280047] shadow-sm transition hover:border-[#CDBBD7] hover:bg-[#F8F4FA] disabled:opacity-50 lg:self-center"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            Refresh Reports
          </button>
        </header>

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[29px] bg-gradient-to-r from-[#1C0035] via-[#280047] to-[#4A2865] px-6 py-8 text-white shadow-[0_22px_55px_rgba(40,0,71,.18)] sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-20 -top-36 h-[350px] w-[350px] rounded-full border border-white/[.09]" />
          <div className="pointer-events-none absolute -right-8 -top-24 h-[270px] w-[270px] rounded-full border border-white/[.07]" />
          <div className="pointer-events-none absolute -bottom-32 left-[35%] h-64 w-64 rounded-full bg-[#FAB23D]/10 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-1 w-36 bg-[#BF1829]" />

          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FAB23D]/30 bg-[#FAB23D]/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.17em] text-[#FAB23D]">
                <Sparkles size={13} />
                Institutional Intelligence
              </span>
              <h2 className="mt-5 text-[29px] font-extrabold leading-tight tracking-[-.045em] sm:text-[36px]">
                A complete view of your institution.
                <br />
                <span className="font-medium text-white/70">
                  Every department. Every insight.
                </span>
              </h2>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-white/65">
                Explore meaningful reports across student records, admissions,
                academic programs and institutional staff.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href="/reports/students"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FAB23D] px-4 py-3 text-[12px] font-extrabold text-[#280047] transition hover:bg-[#FFD078]"
                >
                  Explore Student Reports
                  <ArrowUpRight size={15} />
                </Link>
                <Link
                  href="/reports/admissions"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.08] px-4 py-3 text-[12px] font-bold text-white transition hover:bg-white/[.15]"
                >
                  Admissions Reports
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-[28px] border border-white/10 bg-white/[.06] md:flex">
              <BarChart3 size={76} strokeWidth={1} className="text-[#FAB23D]" />
            </div>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={17} />
              {error}
            </span>
            <button onClick={() => loadReports(true)} className="font-bold underline">
              Try again
            </button>
          </div>
        )}

        {/* INSTITUTIONAL OVERVIEW */}
        <section className="space-y-5">
          <SectionHeading
            eyebrow="Live database overview"
            title="Institutional Overview"
            description="A quick snapshot of the records currently returned by your SIS dashboard API."
            action={
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DCEDE2] bg-[#EFF8F1] px-3 py-1.5 text-[10px] font-extrabold text-[#4D8662]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#65A779]" />
                {lastUpdated ? "DATABASE CONNECTED" : "CONNECTING"}
              </span>
            }
          />
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="h-[145px] animate-pulse rounded-[22px] border border-[#E8E1EC] bg-white" />
              ))}
            </div>
          ) : !error ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </div>
          ) : null}
          {lastUpdated && (
            <p className="text-right text-[10px] font-medium text-[#817887]">
              Last updated{" "}
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          )}
        </section>

        {/* FOUR REPORT CATEGORIES */}
        <section className="space-y-5">
          <SectionHeading
            eyebrow="Complete reporting workspace"
            title="Explore All Reports"
            description="Choose a reporting category to open its dedicated analytics page."
          />
          <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {REPORT_CATEGORIES.map((category) => (
              <ReportCategoryCard key={category.title} category={category} />
            ))}
          </div>
        </section>

        {/* ADMISSIONS SNAPSHOT */}
        <section className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
          {!loading && !error && <AdmissionOverview admissions={admissions} />}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[25px] border border-[#E8E1EC] bg-gradient-to-br from-[#F1EBF5] via-white to-[#FFF8EA] p-6 sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-[#E7DDED]/60" />
            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-white text-[#280047] shadow-sm">
                <PieChart size={23} />
              </span>
              <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#806A8D]">
                Reporting & insights
              </p>
              <h3 className="mt-2 max-w-md text-[25px] font-extrabold leading-tight tracking-[-.045em] text-[#280047]">
                Better visibility.
                <br />
                Better institutional decisions.
              </h3>
              <p className="mt-3 max-w-md text-[13px] leading-6 text-[#817887]">
                Use the dedicated report pages to explore detailed records,
                distributions and comparisons across your institution.
              </p>
            </div>
            <div className="relative mt-7 grid grid-cols-2 gap-3">
              <Link
                href="/reports/academic"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-[11px] font-extrabold text-[#4A2865] transition hover:border-[#CDBBD7] hover:bg-[#F8F4FA]"
              >
                Academic Reports
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/reports/staff"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-[11px] font-extrabold text-[#4A2865] transition hover:border-[#CDBBD7] hover:bg-[#F8F4FA]"
              >
                Staff Reports
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-2 border-t border-[#E8E1EC] pt-5 sm:flex-row sm:items-center">
          <p className="text-[10px] font-semibold text-[#817887]">
            PI-NC · Student Information System
          </p>
          <p className="text-[10px] text-[#817887]">
            Institutional Reporting & Analytics
          </p>
        </footer>
      </div>
    </main>
  );
}
