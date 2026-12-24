"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowUpRight, AlertCircle, AlertTriangle, BookOpen, Building2,
  CalendarDays, CalendarClock, CheckCircle2, Clock3, GraduationCap,
  LayoutDashboard, MapPin, Plus, RefreshCw, Sparkles, Users, UserCheck,
  UserRound, ClipboardCheck, Search, ChevronRight, MoreHorizontal, BarChart3, PieChart,
  Wallet, X, Save, IndianRupee,
} from "lucide-react";
import { getDashboardOverview, getFacultyPayouts, createFacultyPayout, updateFacultyPayoutStatus, getStaff } from "@/lib/api";

const COLORS = ["#280047", "#FAB23D", "#BF1829", "#6B5878", "#D98C25", "#A68AAB"];

const ADMISSION_STATES = [
  { key: "PENDING", label: "Pending", color: "#FAB23D" },
  { key: "UNDER_REVIEW", label: "Under review", color: "#6B5878" },
  { key: "APPROVED", label: "Approved", color: "#287A50" },
  { key: "REJECTED", label: "Rejected", color: "#BF1829" },
  { key: "WAITLISTED", label: "Waitlisted", color: "#A68AAB" },
];

const QUICK_LINKS = [
  { title: "Add a student", detail: "Create a new student profile", href: "/students", icon: UserRound, tone: "purple" },
  { title: "Review admissions", detail: "Manage incoming applications", href: "/admissions", icon: ClipboardCheck, tone: "gold" },
  { title: "Academic programs", detail: "Explore courses and programs", href: "/programs", icon: BookOpen, tone: "blue" },
  { title: "Departments", detail: "View academic departments", href: "/departments", icon: Building2, tone: "green" },
];

function formatDate(value, options = {}) {
  if (!value) return "Not scheduled";

const date = new Date(value);

return Number.isNaN(date.getTime()) ? "Not scheduled" : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", ...options });
}

function formatDateTime(value) {
  if (!value) return "Date unavailable";

const date = new Date(value);

return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function titleCase(value = "") {
  return String(value).toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function isOverdue(value) {
  if (!value) return false;

const date = new Date(value);

if (Number.isNaN(date.getTime())) return false;
  date.setHours(0, 0, 0, 0);

const today = new Date();
  today.setHours(0, 0, 0, 0);

return date < today;
}

function Eyebrow({ children }) {
  return <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[.22em] text-[#4A2865]">{children}</p>;
}

function Panel({ children, className = "" }) {
  return <section className={`group/panel relative overflow-hidden rounded-[28px] border border-[#E9E1EC] bg-gradient-to-br from-white via-white to-[#FCFAFD] shadow-[0_16px_42px_rgba(35,31,83,.055)] transition duration-300 hover:border-[#DCCBE5] hover:shadow-[0_22px_50px_rgba(35,31,83,.085)] before:absolute before:inset-x-8 before:top-0 before:h-[3px] before:rounded-b-full before:bg-gradient-to-r before:from-[#280047] before:via-[#287A50] before:to-[#FAB23D] before:opacity-0 before:transition group-hover/panel:before:opacity-100 ${className}`}>{children}</section>;
}

function PanelTitle({ eyebrow, title, subtitle, href, action = "View all" }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
<div>
<Eyebrow>{eyebrow}</Eyebrow>
<h2 className="text-[24px] font-extrabold tracking-[-.045em] text-[#280047]">{title}</h2>{subtitle && <p className="mt-1.5 text-[14px] leading-6 text-[#77758E]">{subtitle}</p>}</div>{href && <Link href={href} className="inline-flex items-center gap-1 text-[13px] font-bold text-[#6B5878] transition hover:text-[#280047]">{action}<ArrowUpRight size={13}/>
</Link>}</div>;
}

function EmptyState({ icon: Icon = Activity, children }) {
  return <div className="flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E8E1E9] bg-[#FCFAFC] px-5 text-center">
<span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8F3FA] text-[#6B5878]">
<Icon size={18}/>
</span>
<p className="text-[14px] text-[#77758E]">{children}</p>
</div>;
}

function MetricCard({ item, loading }) {
  const Icon = item.icon;

return (
    <Link
      href={item.href}
      className="group relative isolate block overflow-hidden rounded-[26px] border border-[#E9E1EC] bg-gradient-to-br from-white via-white to-[#F8F3FA] p-6 shadow-[0_14px_34px_rgba(41,35,92,.055)] transition duration-300 hover:-translate-y-1 hover:border-[#DCCBE5] hover:shadow-[0_18px_36px_rgba(40,10,71,.09)] focus:outline-none focus:ring-2 focus:ring-[#280047] focus:ring-offset-2"
    >
<div
        className="absolute -right-9 -top-10 h-28 w-28 rounded-full opacity-70 transition duration-500 group-hover:scale-125"
        style={{ background: item.glow }}
      />
<div className="relative flex items-start justify-between">
<div>
<p className="text-[13px] font-extrabold uppercase tracking-[.15em] text-[#77758E]">
            {item.label}
          </p>

          {loading ? (
            <div className="mt-4 h-9 w-20 animate-pulse rounded-lg bg-[#F0ECF1]" />
          ) : (
            <p className="mt-3 text-[42px] font-extrabold leading-none tracking-[-.07em] text-[#280047]">
              {Number(item.value || 0).toLocaleString("en-IN")}
            </p>
          )}
        </div>
<span
          className="flex h-14 w-14 items-center justify-center rounded-[19px] shadow-[0_8px_18px_rgba(35,31,83,.08)]"
          style={{ background: item.soft, color: item.color }}
        >
<Icon size={24} strokeWidth={2.2} />
</span>
</div>
<div className="relative mt-5 flex items-center justify-between border-t border-[#F1EDE9] pt-3">
<span className="text-[13px] text-[#77758E]">
          {item.caption}
        </span>
<span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F3FA] text-[#6B5878] transition group-hover:bg-[#280047] group-hover:text-white">
<ArrowUpRight size={12} />
</span>
</div>
<span
        className="absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-500 group-hover:w-full"
        style={{ background: item.color }}
      />
</Link>
  );
}

function AnalyticsCharts({ departments, admissions }) {
  const departmentTotal = departments.reduce(
    (sum, item) => sum + Number(item.studentCount || 0),
    0
  );

const admissionTotal = ADMISSION_STATES.reduce(
    (sum, item) => sum + Number(admissions?.[item.key] || 0),
    0
  );

const maxDepartment = Math.max(
    1,
    ...departments.map((item) => Number(item.studentCount || 0))
  );

  let running = 0;

const segments = ADMISSION_STATES.map((item) => {
    const count = Number(admissions?.[item.key] || 0);

const start = running;
    running += admissionTotal ? (count / admissionTotal) * 100 : 0;

return {
      ...item,
      count,
      percentage: admissionTotal ? (count / admissionTotal) * 100 : 0,
      start,
      end: running,
    };
  });

const gradient = admissionTotal
    ? `conic-gradient(${segments
        .map((item) => `${item.color} ${item.start}% ${item.end}%`)
        .join(", ")})`
    : "conic-gradient(#E9E1EC 0% 100%)";

return (
    <section className="grid grid-cols-1 gap-5 2xl:grid-cols-[1.15fr_.85fr]">
      {/* Student distribution chart */}
      <Panel className="p-6 sm:p-8">
<div className="mb-8 flex flex-wrap items-start justify-between gap-4">
<div>
<div className="mb-3 flex items-center gap-2">
<span className="h-2 w-2 rounded-full bg-[#280047]" />
<Eyebrow>Academic analytics</Eyebrow>
</div>
<h2 className="text-[26px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[29px]">
              Student distribution
            </h2>
<p className="mt-2 text-[15px] leading-6 text-[#77758E]">
              Enrolment volume across academic departments
            </p>
</div>
<span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#F4EDF7] to-[#E8DDEC] text-[#280047] shadow-[0_8px_20px_rgba(103,80,216,.14)]">
<BarChart3 size={25} strokeWidth={2.2} />
</span>
</div>

        {departments.length ? (
          <>
<div className="relative rounded-[22px] border border-[#E9E1EC] bg-gradient-to-b from-[#FCFAFD] to-white px-4 pb-4 pt-5 sm:px-6">
<div className="pointer-events-none absolute inset-x-6 bottom-[68px] top-8 flex flex-col justify-between">
                {[0, 1, 2, 3].map((line) => (
                  <div key={line} className="border-t border-dashed border-[#E9E1EC]" />
                ))}
              </div>
<div className="relative grid min-h-[245px] grid-cols-2 items-end gap-4 sm:grid-cols-3 sm:gap-7">
                {departments.map((item, index) => {
                  const count = Number(item.studentCount || 0);

const height = count === 0 ? 3 : Math.max(9, (count / maxDepartment) * 100);

const color = COLORS[index % COLORS.length];

return (
                    <Link
                      key={item.id || item.name}
                      href={`/students?departmentId=${item.id}`}
                      className="group flex h-full min-w-0 flex-col items-center justify-end rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#280047]"
                      title={`View ${item.name} students`}
                    >
<span className="mb-3 rounded-full border border-[#E9E1EC] bg-white px-3 py-1 text-[15px] font-extrabold tabular-nums text-[#4A3656] shadow-sm transition group-hover:-translate-y-1">
                        {count.toLocaleString("en-IN")}
                      </span>
<div className="relative flex h-[165px] w-full max-w-[92px] items-end overflow-hidden rounded-t-[18px] rounded-b-[8px] bg-[#F0EEF7] shadow-inner">
<div
                          className="relative w-full rounded-t-[17px] transition-all duration-700 ease-out group-hover:brightness-110"
                          style={{
                            height: `${height}%`,
                            background: `linear-gradient(180deg, ${color} 0%, ${color}CC 100%)`,
                            boxShadow: `0 -5px 20px ${color}22`,
                          }}
                        >
<span className="absolute inset-x-2 top-2 h-1 rounded-full bg-white/30" />
</div>
</div>
<p className="mt-4 min-h-[42px] max-w-[170px] text-center text-[13px] font-bold leading-5 text-[#51445B] sm:text-[14px]">
                        {item.name}
                      </p>
<span className="mt-1 text-[11px] font-semibold text-[#9A95A8]">
                        {departmentTotal
                          ? `${Math.round((count / departmentTotal) * 100)}% of students`
                          : "No enrolments"}
                      </span>
</Link>
                  );
                })}
              </div>
</div>
<div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#E9E1EC] bg-gradient-to-r from-[#F8F3FA] via-[#F8F3FA] to-[#EFF8F7] px-5 py-4">
<div className="flex items-center gap-3">
<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#280047] shadow-sm">
<Users size={19} />
</span>
<div>
<p className="text-[13px] font-semibold text-[#77758E]">Total students across departments</p>
<p className="mt-0.5 text-[11px] text-[#A09AAF]">Current registered student distribution</p>
</div>
</div>
<span className="text-[27px] font-extrabold tracking-[-.05em] text-[#280047]">
                {departmentTotal.toLocaleString("en-IN")}
              </span>
</div>
</>
        ) : (
          <EmptyState icon={BarChart3}>Department data will appear here when available.</EmptyState>
        )}
      </Panel>

      {/* Admissions doughnut chart */}
      <Panel className="p-6 sm:p-8">
<div className="mb-8 flex flex-wrap items-start justify-between gap-4">
<div>
<div className="mb-3 flex items-center gap-2">
<span className="h-2 w-2 rounded-full bg-[#FAB23D]" />
<Eyebrow>Admissions analytics</Eyebrow>
</div>
<h2 className="text-[26px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[29px]">
              Admissions breakdown
            </h2>
<p className="mt-2 text-[15px] leading-6 text-[#77758E]">
              Applications grouped by their current status
            </p>
</div>
<span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#FFF4DF] to-[#FFE5AC] text-[#A77A37] shadow-[0_8px_20px_rgba(230,162,60,.16)]">
<PieChart size={25} strokeWidth={2.2} />
</span>
</div>
<div className="grid items-center gap-7 lg:grid-cols-[minmax(190px,.9fr)_1.1fr]">
<div className="flex flex-col items-center justify-center rounded-[24px] border border-[#F8F3FA] bg-gradient-to-br from-[#FCFAFD] to-[#F8F3FA] px-4 py-7">
<div
              className="relative flex h-[218px] w-[218px] items-center justify-center rounded-full p-[17px] shadow-[0_14px_35px_rgba(48,39,88,.12)]"
              style={{ background: gradient }}
              role="img"
              aria-label={`${admissionTotal} total applications across admission statuses`}
            >
<div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-[#EEEAF5] bg-white shadow-inner">
<span className="text-[48px] font-extrabold leading-none tracking-[-.07em] text-[#280047]">
                  {admissionTotal.toLocaleString("en-IN")}
                </span>
<span className="mt-2 text-[11px] font-extrabold uppercase tracking-[.19em] text-[#8B859D]">
                  Applications
                </span>
<span className="mt-3 rounded-full bg-[#F8F3FA] px-3 py-1 text-[10px] font-bold text-[#280047]">
                  All statuses
                </span>
</div>
</div>
<p className="mt-5 text-center text-[12px] font-medium text-[#8D879B]">
              Live application status overview
            </p>
</div>
<div className="space-y-3">
            {segments.map((item) => (
              <Link
                key={item.key}
                href={`/admissions?status=${item.key.toLowerCase()}`}
                className="block rounded-[17px] border border-[#EEEAF4] bg-white p-3.5 transition hover:border-[#DCCBE5] hover:bg-[#FCFAFD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#280047]"
              >
<div className="mb-2 flex items-center justify-between gap-3">
<span className="flex min-w-0 items-center gap-2.5 text-[13px] font-bold text-[#51445B] sm:text-[14px]">
<span
                      className="h-3 w-3 shrink-0 rounded-[4px] shadow-sm"
                      style={{ background: item.color }}
                    />
<span className="truncate">{item.label}</span>
</span>
<span className="text-[16px] font-extrabold tabular-nums text-[#35213F]">
                    {item.count.toLocaleString("en-IN")}
                  </span>
</div>
<div className="h-2 overflow-hidden rounded-full bg-[#F0EEF5]">
<div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.percentage}%`, background: item.color }}
                  />
</div>
<p className="mt-1.5 text-right text-[10px] font-semibold tabular-nums text-[#9690A3]">
                  {item.percentage.toFixed(1)}%
                </p>
</Link>
            ))}
          </div>
</div>
<div className="mt-6 flex items-start gap-3 rounded-[18px] border border-[#E9E6F5] bg-[#F8F3FA] px-4 py-3.5">
<span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#280047] shadow-sm">
<Activity size={16} />
</span>
<p className="text-[12px] leading-5 text-[#817B91]">
            This breakdown reflects admission records currently returned by your SIS database.
          </p>
</div>
</Panel>
</section>
  );
}

function FeesOverviewPanel({ fees, loading }) {
  const totalFees = Number(fees?.totalFees || 0);

const creditedAmount = Number(fees?.creditedAmount || 0);

const pendingAmount = Number(fees?.pendingAmount || 0);

const creditedPercentage = Number(fees?.creditedPercentage || 0);

const pendingPercentage = Number(fees?.pendingPercentage || 0);

const collections = fees?.monthlyCollections || [];

const outstandingStudents = fees?.outstandingStudents || [];

const maxCollection = Math.max(1, ...collections.map((item) => Number(item.credited || 0)));

const hasFeeRecords = totalFees > 0 || creditedAmount > 0 || pendingAmount > 0;

const ringBackground = hasFeeRecords
    ? `conic-gradient(#0055A5 0% ${Math.min(creditedPercentage, 100)}%, #FAB23D ${Math.min(creditedPercentage, 100)}% 100%)`
    : "#EEEAF2";

return (
    <Panel className="p-6 sm:p-8">
<div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
<div>
<div className="mb-2 flex items-center gap-2">
<span className="h-2 w-2 rounded-full bg-[#FAB23D]" />
<Eyebrow>Finance snapshot</Eyebrow>
</div>
<h2 className="text-[26px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[29px]">
            Student fee overview
          </h2>
<p className="mt-2 text-[14px] leading-6 text-[#77758E]">
            Fee assessments, credited payments and outstanding student balances
          </p>
</div>
<span className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E9E1EC] bg-[#FCFAFD] px-3.5 py-2.5 text-[11px] font-bold text-[#6B5878]">
<Activity size={14} /> Live fee records
        </span>
</div>
<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
<div className="rounded-[21px] border border-[#E9E1EC] bg-gradient-to-br from-[#F8F3FA] to-white p-5">
<p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-[#89839A]">Total fees assessed</p>
<p className="mt-3 text-[27px] font-extrabold tracking-[-.05em] text-[#280047]">
            {loading ? "—" : formatCurrency(totalFees)}
          </p>
<p className="mt-2 text-[12px] text-[#89839A]">Total recorded student fee amounts</p>
</div>
<div className="rounded-[21px] border border-[#D9E3F0] bg-gradient-to-br from-[#EEF3FA] to-white p-5">
<p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-[#315F91]">Credited / received</p>
<p className="mt-3 text-[27px] font-extrabold tracking-[-.05em] text-[#0055A5]">
            {loading ? "—" : formatCurrency(creditedAmount)}
          </p>
<p className="mt-2 text-[12px] text-[#89839A]">Payments with CREDITED status</p>
</div>
<div className="rounded-[21px] border border-[#F1E3C8] bg-gradient-to-br from-[#FFFAEF] to-white p-5">
<p className="text-[11px] font-extrabold uppercase tracking-[.14em] text-[#A8792B]">Pending / outstanding</p>
<p className="mt-3 text-[27px] font-extrabold tracking-[-.05em] text-[#A8792B]">
            {loading ? "—" : formatCurrency(pendingAmount)}
          </p>
<p className="mt-2 text-[12px] text-[#89839A]">Remaining balance across fee records</p>
</div>
</div>

      {!loading && !hasFeeRecords ? (
        <div className="mt-5">
<EmptyState icon={BarChart3}>
            No student fee records are available yet. Fee totals and collection charts will appear here after fee records and credited payments are entered.
          </EmptyState>
</div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[.82fr_1.18fr]">
<div className="rounded-[23px] border border-[#E9E1EC] bg-gradient-to-br from-[#FCFAFD] to-white p-5 sm:p-6">
<p className="text-[14px] font-extrabold text-[#35213F]">Collection status</p>
<p className="mt-1 text-[12px] text-[#89839A]">Credited payments compared with assessed fees</p>
<div className="mt-6 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
<div
                className="relative flex h-[176px] w-[176px] shrink-0 items-center justify-center rounded-full p-[15px]"
                style={{ background: ringBackground }}
                role="img"
                aria-label={`${creditedPercentage}% credited and ${pendingPercentage}% pending`}
              >
<div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white shadow-inner">
<span className="text-[35px] font-extrabold leading-none tracking-[-.06em] text-[#280047]">
                    {creditedPercentage.toFixed(1)}%
                  </span>
<span className="mt-2 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#89839A]">Collected</span>
</div>
</div>
<div className="w-full max-w-[220px] space-y-4">
<div>
<div className="mb-1.5 flex items-center justify-between gap-3">
<span className="flex items-center gap-2 text-[12px] font-bold text-[#51445B]">
<span className="h-2.5 w-2.5 rounded-sm bg-[#0055A5]" />Credited</span>
<span className="text-[12px] font-extrabold text-[#0055A5]">{creditedPercentage.toFixed(1)}%</span>
</div>
<p className="text-[15px] font-extrabold text-[#35213F]">{formatCurrency(creditedAmount)}</p>
</div>
<div>
<div className="mb-1.5 flex items-center justify-between gap-3">
<span className="flex items-center gap-2 text-[12px] font-bold text-[#51445B]">
<span className="h-2.5 w-2.5 rounded-sm bg-[#FAB23D]" />Pending</span>
<span className="text-[12px] font-extrabold text-[#A8792B]">{pendingPercentage.toFixed(1)}%</span>
</div>
<p className="text-[15px] font-extrabold text-[#35213F]">{formatCurrency(pendingAmount)}</p>
</div>
</div>
</div>
</div>
<div className="rounded-[23px] border border-[#E9E1EC] bg-white p-5 sm:p-6">
<div className="flex flex-wrap items-start justify-between gap-2">
<div>
<p className="text-[14px] font-extrabold text-[#35213F]">Monthly fee collections</p>
<p className="mt-1 text-[12px] text-[#89839A]">Credited payments over the last six months</p>
</div>
<span className="rounded-full bg-[#EEF3FA] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.1em] text-[#0055A5]">Credited only</span>
</div>

            {collections.length ? (
              <div className="mt-6 space-y-4">
                {collections.map((item) => {
                  const amount = Number(item.credited || 0);

const width = amount > 0 ? Math.max(1.5, (amount / maxCollection) * 100) : 0;

return (
                    <div key={item.month} className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[48px_minmax(0,1fr)_132px] sm:gap-4">
<span className="text-[13px] font-extrabold text-[#51445B]">{item.month}</span>
<div className="h-4 overflow-hidden rounded-full bg-[#F0ECF3]">
<div
                          className="h-full rounded-full bg-gradient-to-r from-[#280047] via-[#5B347B] to-[#76549A] transition-all duration-700"
                          style={{ width: `${width}%` }}
                          title={`${item.month}: ${formatCurrency(amount)}`}
                        />
</div>
<span className="min-w-[94px] text-right text-[13px] font-extrabold tabular-nums text-[#280047] sm:min-w-0 sm:text-[14px]">
                        {formatCurrency(amount)}
                      </span>
</div>
                  );
                })}
                <div className="mt-5 flex items-center justify-between border-t border-[#EEEAF2] pt-4">
<span className="text-[11px] font-bold uppercase tracking-[.12em] text-[#89839A]">Six-month total</span>
<span className="text-[17px] font-extrabold tabular-nums text-[#0055A5]">
                    {formatCurrency(collections.reduce((sum, item) => sum + Number(item.credited || 0), 0))}
                  </span>
</div>
</div>
            ) : (
              <div className="mt-5">
<EmptyState icon={BarChart3}>Monthly collection data will appear here.</EmptyState>
</div>
            )}
          </div>
</div>
      )}

      <div className="mt-5 overflow-hidden rounded-[22px] border border-[#DCD3E4] bg-white">
<div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E1EC] bg-[#F8F3FA] px-5 py-5 sm:px-6">
<div>
<p className="text-[16px] font-extrabold text-[#280047]">Highest outstanding balances</p>
<p className="mt-1 text-[12px] text-[#6B5878]">Students with the largest remaining fee amounts</p>
</div>
<Link href="/students" className="inline-flex items-center gap-1 rounded-lg border border-[#DCD3E4] bg-white px-3 py-2 text-[12px] font-extrabold text-[#280047] hover:bg-[#F8F3FA]">
            Student directory <ArrowUpRight size={13} />
</Link>
</div>

        {outstandingStudents.length ? (
          <div className="overflow-x-auto">
<table className="w-full min-w-[680px] text-left">
<thead>
<tr className="border-b border-[#E9E1EC] bg-[#FCFAFD] text-[11px] font-extrabold uppercase tracking-[.12em] text-[#6B5878]">
<th className="px-5 py-4 sm:px-6">Student</th>
<th className="px-4 py-4 text-right">Total fees</th>
<th className="px-4 py-4 text-right">Credited</th>
<th className="px-5 py-4 text-right sm:px-6">Pending balance</th>
</tr>
</thead>
<tbody>
                {outstandingStudents.map((student, index) => (
                  <tr key={student.studentId} className={`border-b border-[#EEEAF2] last:border-0 ${index % 2 === 0 ? "bg-white" : "bg-[#FCFAFD]"} hover:bg-[#F7F3FA]`}>
<td className="px-5 py-4 sm:px-6">
<p className="text-[14px] font-extrabold text-[#280047]">{student.studentName || "Unnamed student"}</p>
<p className="mt-1 text-[12px] font-semibold text-[#6B5878]">{student.studentNumber || student.email || "Student record"}</p>
</td>
<td className="px-4 py-4 text-right">
<span className="whitespace-nowrap text-[14px] font-extrabold tabular-nums text-[#35213F]">{formatCurrency(student.totalFees)}</span>
</td>
<td className="px-4 py-4 text-right">
<span className="whitespace-nowrap text-[14px] font-extrabold tabular-nums text-[#0055A5]">{formatCurrency(student.creditedAmount)}</span>
</td>
<td className="px-5 py-4 text-right sm:px-6">
<span className="inline-flex min-w-[116px] justify-end rounded-xl border border-[#F0D9A9] bg-[#FFF6E4] px-3 py-2 text-[15px] font-black tabular-nums text-[#8A5700]">
                        {formatCurrency(student.pendingAmount)}
                      </span>
</td>
</tr>
                ))}
              </tbody>
</table>
</div>
        ) : (
          <div className="p-5">
<EmptyState icon={CheckCircle2}>No outstanding student balances found.</EmptyState>
</div>
        )}
      </div>
<p className="mt-4 text-[10px] leading-5 text-[#A09AAA]">
        Pending amounts are calculated per fee record as assessed amount minus payments marked CREDITED. Pending or failed payment transactions are not counted as received.
      </p>
</Panel>
  );
}

function StudentsPanel({ students }) {
  const activeCount = students.filter((student) => student.isActive !== false).length;

const inactiveCount = students.length - activeCount;

const avatarTones = [
    "from-[#F4EDF7] to-[#E8DDEC] text-[#280047]",
    "from-[#E1F5F1] to-[#CDEDE6] text-[#287A50]",
    "from-[#FFF1D9] to-[#FFE4B4] text-[#A66B16]",
    "from-[#FDE9E8] to-[#F9D6D3] text-[#BF1829]",
    "from-[#F8F3FA] to-[#E8DDEC] text-[#6B5878]",
  ];

return (
    <Panel className="overflow-hidden">
<div className="relative overflow-hidden border-b border-[#E9E1EC] bg-gradient-to-r from-[#F8F3FA] via-white to-[#EFF9F7] px-6 py-7 sm:px-8">
<div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#E8DDEC]/35 blur-2xl" />
<div className="relative flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
<div>
<div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E9D9EA] bg-white/80 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.17em] text-[#4A2865] shadow-sm">
<Users size={13} /> Student records
            </div>
<h2 className="text-[26px] font-extrabold tracking-[-.05em] text-[#280047] sm:text-[30px]">
              Recently enrolled
            </h2>
<p className="mt-2 text-[14px] leading-6 text-[#77758E]">
              The newest profiles added to your institution
            </p>
</div>
<div className="flex flex-wrap items-center gap-2">
<div className="rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-sm">
<p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-[#9993A8]">Showing</p>
<p className="mt-0.5 text-[22px] font-extrabold leading-none text-[#280047]">{students.length}</p>
</div>
<div className="rounded-2xl border border-[#D8EEE8] bg-[#F1FAF7] px-4 py-3">
<p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-[#287A50]">Active</p>
<p className="mt-0.5 text-[22px] font-extrabold leading-none text-[#287A50]">{activeCount}</p>
</div>
<div className="rounded-2xl border border-[#E9E1EC] bg-white/90 px-4 py-3 shadow-sm">
<p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-[#9993A8]">Inactive</p>
<p className="mt-0.5 text-[22px] font-extrabold leading-none text-[#77758E]">{inactiveCount}</p>
</div>
</div>
</div>
</div>

      {students.length === 0 ? (
        <div className="p-6">
<EmptyState icon={Users}>No student profiles match your search.</EmptyState>
</div>
      ) : (
        <div className="overflow-x-auto">
<table className="w-full min-w-[760px] text-left">
<thead>
<tr className="border-b border-[#EAE8F2] bg-[#F8F3FA] text-[11px] font-extrabold uppercase tracking-[.17em] text-[#918BA0]">
<th className="px-7 py-4">Student profile</th>
<th className="px-5 py-4">Academic program</th>
<th className="px-5 py-4">Date added</th>
<th className="px-7 py-4">Status</th>
</tr>
</thead>
<tbody>
              {students.map((student, index) => {
                const active = student.isActive !== false;

const name = `${student.firstName || ""} ${student.lastName || ""}`.trim();

const initials = `${student.firstName?.[0] || "S"}${student.lastName?.[0] || ""}`;

return (
                  <tr
                    key={student.id}
                    className="group border-b border-[#F0EEF5] transition duration-200 last:border-0 hover:bg-gradient-to-r hover:from-[#F8F3FA] hover:via-white hover:to-[#F2FAF8]"
                  >
<td className="px-7 py-5">
<div className="flex items-center gap-4">
<span className={`relative flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[17px] bg-gradient-to-br text-[14px] font-extrabold shadow-[0_5px_13px_rgba(45,38,88,.09)] ring-1 ring-white transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${avatarTones[index % avatarTones.length]}`}>
                          {initials}
                          <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[2.5px] border-white bg-[#287A50]" />
</span>
<div className="min-w-0">
<p className="max-w-[230px] truncate text-[15px] font-extrabold tracking-[-.02em] text-[#35213F]">{name || "Unnamed student"}</p>
<p className="mt-1 text-[12px] font-medium tracking-[.025em] text-[#9690A3]">{student.studentNumber || "Student profile"}</p>
</div>
</div>
</td>
<td className="px-5 py-5">
<span className="inline-flex max-w-[270px] items-center gap-2 rounded-xl border border-[#E9E1EC] bg-[#FAF9FD] px-3 py-2 text-[13px] font-semibold leading-5 text-[#51445B]">
<BookOpen size={13} className="shrink-0 text-[#6B5878]" />
<span className="truncate">{student.program?.name || "Program not assigned"}</span>
</span>
</td>
<td className="whitespace-nowrap px-5 py-5">
<span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#77758E]">
<CalendarDays size={14} className="text-[#A29BB2]" />
                        {formatDate(student.createdAt || student.admissionDate)}
                      </span>
</td>
<td className="px-7 py-5">
<span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-extrabold ${active ? "border-[#CDEDE5] bg-[#EAF8F4] text-[#287A50]" : "border-[#E8E5ED] bg-[#F4F2F6] text-[#817B8B]"}`}>
<span className={`h-2 w-2 rounded-full ${active ? "bg-[#287A50] shadow-[0_0_0_3px_rgba(21,154,145,.12)]" : "bg-[#A49EAC]"}`} />
                        {active ? "Active" : "Inactive"}
                      </span>
</td>
</tr>
                );
              })}
            </tbody>
</table>
</div>
      )}

      <div className="flex flex-col justify-between gap-2 border-t border-[#E9E1EC] bg-gradient-to-r from-[#FCFAFD] to-[#F4FAF8] px-6 py-4 text-[12px] sm:flex-row sm:items-center sm:px-8">
<span className="font-medium text-[#89839A]">Showing the latest student profiles from your SIS database</span>
<Link href="/students" className="inline-flex items-center gap-1.5 font-extrabold text-[#280047] transition hover:text-[#280047]">
          Open student directory <ArrowUpRight size={14} />
</Link>
</div>
</Panel>
  );
}

function TasksPanel({ tasks }) {
  const overdueCount = tasks.filter((task) => isOverdue(task.dueDate)).length;

const urgentCount = tasks.filter((task) => ["URGENT", "HIGH"].includes(task.priority)).length;

const taskStyles = {
    URGENT: { label: "Urgent", color: "text-[#BF1829]", badge: "border-[#F6D4D5] bg-[#FFF0F0]", icon: "bg-[#FFE5E5] text-[#BF1829]", rail: "bg-[#BF1829]", Icon: AlertTriangle },
    HIGH: { label: "High", color: "text-[#A86A13]", badge: "border-[#F3DFB9] bg-[#FFF7E8]", icon: "bg-[#FFF0D3] text-[#A8792B]", rail: "bg-[#FAB23D]", Icon: AlertCircle },
    MEDIUM: { label: "Medium", color: "text-[#6B5878]", badge: "border-[#D6E5FA] bg-[#EFF6FF]", icon: "bg-[#F8F3FA] text-[#6B5878]", rail: "bg-[#5791D6]", Icon: ClipboardCheck },
    LOW: { label: "Low", color: "text-[#287A50]", badge: "border-[#D1ECE5] bg-[#EFFAF6]", icon: "bg-[#E1F4EE] text-[#287A50]", rail: "bg-[#287A50]", Icon: CheckCircle2 },
  };

return (
    <Panel className="p-6 sm:p-8">
<div className="mb-6 flex flex-wrap items-start justify-between gap-4">
<div>
<div className="mb-2 flex items-center gap-2">
<span className="h-2 w-2 rounded-full bg-[#BF1829]" />
<Eyebrow>Daily operations</Eyebrow>
</div>
<h2 className="text-[26px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[29px]">Priority tasks</h2>
<p className="mt-2 text-[15px] leading-6 text-[#77758E]">Stay on top of important work and approaching deadlines</p>
</div>
<Link href="/tasks" className="inline-flex items-center gap-2 rounded-xl border border-[#E7E1F1] bg-white px-4 py-2.5 text-[13px] font-extrabold text-[#280047] shadow-sm transition hover:-translate-y-0.5 hover:border-[#CFC4EE] hover:bg-[#F9F7FF]">
          Task manager <ArrowUpRight size={15} />
</Link>
</div>
<div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
<div className="flex items-center gap-3 rounded-[18px] border border-[#E9E1EC] bg-gradient-to-br from-[#F8F3FA] to-white p-4">
<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4EDF7] text-[#280047]">
<ClipboardCheck size={19}/>
</span>
<div>
<p className="text-[23px] font-extrabold leading-none text-[#280047]">{tasks.length}</p>
<p className="mt-1 text-[11px] font-bold uppercase tracking-[.12em] text-[#89839A]">Open tasks</p>
</div>
</div>
<div className="flex items-center gap-3 rounded-[18px] border border-[#F2DDDD] bg-gradient-to-br from-[#FFF5F4] to-white p-4">
<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFE7E5] text-[#BF1829]">
<AlertTriangle size={19}/>
</span>
<div>
<p className="text-[23px] font-extrabold leading-none text-[#280047]">{overdueCount}</p>
<p className="mt-1 text-[11px] font-bold uppercase tracking-[.12em] text-[#89839A]">Overdue</p>
</div>
</div>
<div className="col-span-2 flex items-center gap-3 rounded-[18px] border border-[#F1E5CA] bg-gradient-to-br from-[#FFFAEF] to-white p-4 sm:col-span-1">
<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0D3] text-[#A8792B]">
<FlagIcon />
</span>
<div>
<p className="text-[23px] font-extrabold leading-none text-[#280047]">{urgentCount}</p>
<p className="mt-1 text-[11px] font-bold uppercase tracking-[.12em] text-[#89839A]">High priority</p>
</div>
</div>
</div>

      {tasks.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#DCD6EB] bg-gradient-to-br from-[#FCFAFD] to-[#F4FAF8] p-8">
<EmptyState icon={CheckCircle2}>You're all caught up. No pending tasks.</EmptyState>
</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task, index) => {
            const overdue = isOverdue(task.dueDate);

const priority = String(task.priority || "MEDIUM").toUpperCase();

const style = taskStyles[priority] || taskStyles.MEDIUM;

const PriorityIcon = overdue ? AlertTriangle : style.Icon;

return (
              <article key={task.id} className={`group/task relative overflow-hidden rounded-[21px] border bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_13px_28px_rgba(41,35,92,.075)] ${overdue ? "border-[#F0D5D5] hover:border-[#E9BFC0]" : "border-[#E9E1EC] hover:border-[#DCCBE5]"}`}>
<span className={`absolute inset-y-0 left-0 w-[5px] ${overdue ? "bg-[#BF1829]" : style.rail}`} />
<div className="flex flex-col gap-4 p-4 pl-5 sm:flex-row sm:items-center sm:p-5 sm:pl-6">
<span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] shadow-sm transition duration-300 group-hover/task:scale-105 ${overdue ? "bg-[#FFE7E5] text-[#BF1829]" : style.icon}`}>
<PriorityIcon size={21} strokeWidth={2.1}/>
</span>
<div className="min-w-0 flex-1">
<div className="flex flex-wrap items-center gap-2.5">
<span className="text-[11px] font-extrabold tabular-nums text-[#AAA4B6]">{String(index + 1).padStart(2, "0")}</span>
<h3 className="text-[15px] font-extrabold leading-6 tracking-[-.02em] text-[#35213F] sm:text-[16px]">{task.title || "Untitled task"}</h3>
                      {overdue && <span className="rounded-full border border-[#F2D1D1] bg-[#FFF0F0] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.1em] text-[#BF1829]">Overdue</span>}
                    </div>
                    {task.description && <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[#858097]">{task.description}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-semibold text-[#858097]">
<span className={`inline-flex items-center gap-1.5 ${overdue ? "font-extrabold text-[#BF1829]" : ""}`}>
<CalendarClock size={14}/>{task.dueDate ? `${overdue ? "Past due" : "Due"} ${formatDate(task.dueDate)}` : "No due date"}</span>
<span className="inline-flex items-center gap-1.5">
<Activity size={14}/>{titleCase(task.status || "Pending")}</span>
                      {task.assignedTo?.name && <span className="inline-flex items-center gap-1.5">
<UserRound size={14}/>{task.assignedTo.name}</span>}
                    </div>
</div>
<div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
<span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.12em] ${style.badge} ${style.color}`}>
<span className={`h-1.5 w-1.5 rounded-full ${style.rail}`} />{style.label} priority</span>
<span className="text-[11px] font-semibold text-[#AAA4B6]">Task {String(index + 1).padStart(2, "0")}</span>
</div>
</div>
</article>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[17px] border border-[#E9E1EC] bg-gradient-to-r from-[#F8F3FA] via-[#FCFAFD] to-[#F0F9F6] px-4 py-3.5">
<span className="text-[12px] font-semibold text-[#77758E]">Review tasks regularly to keep campus operations moving.</span>
<Link href="/tasks" className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-[#280047] hover:text-[#280047]">View all tasks <ChevronRight size={14}/>
</Link>
</div>
</Panel>
  );
}

function FlagIcon() {
  return <Activity size={19} />;
}

function EventsPanel({ events }) {
  const eventTones = [
    { soft: "from-[#F4EDF7] to-[#E8DDEC]", ink: "text-[#280047]", rail: "bg-[#280047]", icon: CalendarDays },
    { soft: "from-[#E6F6F3] to-[#D2EEE8]", ink: "text-[#287A50]", rail: "bg-[#287A50]", icon: GraduationCap },
    { soft: "from-[#FFF3DE] to-[#FFE6B8]", ink: "text-[#A8792B]", rail: "bg-[#FAB23D]", icon: Users },
    { soft: "from-[#FDEDEC] to-[#F9D9D7]", ink: "text-[#BF1829]", rail: "bg-[#BF1829]", icon: Sparkles },
  ];

const upcomingCount = events.length;

const nextEvent = events[0];

return (
    <Panel className="p-6 sm:p-7">
<div className="mb-6 flex flex-wrap items-start justify-between gap-3">
<div>
<Eyebrow>Campus calendar</Eyebrow>
<h2 className="text-[25px] font-extrabold tracking-[-.045em] text-[#280047]">Upcoming events</h2>
<p className="mt-1.5 text-[14px] leading-6 text-[#77758E]">Important dates and activities across your campus</p>
</div>
<Link href="/events" className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E1EC] bg-[#F8F3FA] px-3.5 py-2.5 text-[13px] font-extrabold text-[#280047] transition hover:border-[#DCCBE5] hover:bg-[#F4EDF7]">
          Open calendar <ArrowUpRight size={14}/>
</Link>
</div>
<div className="mb-5 grid grid-cols-2 gap-3">
<div className="relative overflow-hidden rounded-[20px] border border-[#E9D9EA] bg-gradient-to-br from-[#F8F3FA] to-white p-4">
<span className="absolute -right-4 -top-5 h-20 w-20 rounded-full bg-[#280047]/[.07]" />
<div className="relative flex items-center gap-3">
<span className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-white text-[#280047] shadow-sm">
<CalendarDays size={20}/>
</span>
<div>
<p className="text-[25px] font-extrabold leading-none tracking-[-.05em] text-[#280047]">{upcomingCount}</p>
<p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[.12em] text-[#89839A]">Scheduled</p>
</div>
</div>
</div>
<div className="relative overflow-hidden rounded-[20px] border border-[#DCEDE9] bg-gradient-to-br from-[#EFF9F6] to-white p-4">
<span className="absolute -right-4 -top-5 h-20 w-20 rounded-full bg-[#287A50]/[.07]" />
<div className="relative flex items-center gap-3">
<span className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-white text-[#287A50] shadow-sm">
<Clock3 size={20}/>
</span>
<div className="min-w-0">
<p className="truncate text-[15px] font-extrabold leading-tight text-[#280047]">{nextEvent?.startDate ? formatDate(nextEvent.startDate) : "—"}</p>
<p className="mt-1.5 text-[11px] font-extrabold uppercase tracking-[.12em] text-[#89839A]">Next event</p>
</div>
</div>
</div>
</div>

      {events.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#DCD6EB] bg-gradient-to-br from-[#FCFAFD] to-[#F4FAF8] p-5">
<EmptyState icon={CalendarDays}>No upcoming events have been scheduled.</EmptyState>
</div>
      ) : (
        <div className="space-y-3">
          {events.map((event, index) => {
            const date = event.startDate ? new Date(event.startDate) : null;

const valid = date && !Number.isNaN(date.getTime());

const tone = eventTones[index % eventTones.length];

const EventIcon = tone.icon;

return (
              <article key={event.id} className="group/event relative overflow-hidden rounded-[21px] border border-[#E9E1EC] bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#D8D0EF] hover:bg-[#FDFCFF] hover:shadow-[0_13px_28px_rgba(41,35,92,.07)] sm:p-5">
<span className={`absolute inset-y-0 left-0 w-[4px] ${tone.rail} opacity-80`} />
<div className="flex gap-4 pl-1">
<div className={`flex w-[68px] shrink-0 flex-col items-center justify-center rounded-[18px] bg-gradient-to-br ${tone.soft} py-3 ${tone.ink} shadow-sm`}>
<span className="text-[27px] font-extrabold leading-none tracking-[-.06em]">{valid ? date.getDate() : "—"}</span>
<span className="mt-1.5 text-[12px] font-extrabold uppercase tracking-[.14em]">{valid ? date.toLocaleDateString("en-IN", { month: "short" }) : "Date"}</span>
                    {valid && <span className="mt-1 text-[10px] font-bold opacity-70">{date.toLocaleDateString("en-IN", { weekday: "short" })}</span>}
                  </div>
<div className="min-w-0 flex-1">
<div className="flex flex-wrap items-start justify-between gap-2">
<div className="min-w-0">
<h3 className="text-[16px] font-extrabold leading-6 tracking-[-.025em] text-[#35213F] sm:text-[17px]">{event.title || "Campus event"}</h3>
                        {event.description && <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-[#858097]">{event.description}</p>}
                      </div>
<span className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone.soft} ${tone.ink} sm:flex`}>
<EventIcon size={17}/>
</span>
</div>
<div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12px] font-semibold text-[#85829A]">
<span className="inline-flex items-center gap-1.5">
<Clock3 size={13} className="text-[#6B5878]"/>{valid ? date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "Time unavailable"}</span>
                      {event.location && <span className="inline-flex items-center gap-1.5">
<MapPin size={13} className="text-[#287A50]"/>
<span className="line-clamp-1">{event.location}</span>
</span>}
                    </div>
</div>
</div>
</article>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-[17px] border border-[#E9E1EC] bg-gradient-to-r from-[#F8F3FA] via-[#FAF9FD] to-[#EFF8F7] px-4 py-3.5">
<span className="text-[12px] font-semibold text-[#77758E]">Stay ahead of important campus dates.</span>
<Link href="/events" className="inline-flex shrink-0 items-center gap-1 text-[12px] font-extrabold text-[#280047] transition hover:text-[#280047]">View events <ChevronRight size={14}/>
</Link>
</div>
</Panel>
  );
}

function FacultyPayoutPanel() {
  const [payouts, setPayouts] = useState([]);

const [totals, setTotals] = useState({
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
    pendingCount: 0,
  });

const [faculty, setFaculty] = useState([]);

const [loading, setLoading] = useState(true);

const [saving, setSaving] = useState(false);

const [error, setError] = useState("");

const [success, setSuccess] = useState("");

const [showForm, setShowForm] = useState(false);

const [payoutToConfirm, setPayoutToConfirm] = useState(null);

const [updatingStatus, setUpdatingStatus] = useState(false);

const [statusFilter, setStatusFilter] = useState("ALL");

const [monthFilter, setMonthFilter] = useState("");

const [yearFilter, setYearFilter] = useState(String(new Date().getFullYear()));

const currentDate = new Date();

const [form, setForm] = useState({
    staffId: "",
    month: String(currentDate.getMonth() + 1),
    year: String(currentDate.getFullYear()),
    amount: "",
    status: "PENDING",
    paymentDate: "",
    paymentMethod: "",
    transactionReference: "",
    remarks: "",
  });

const loadPayouts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

const response = await getFacultyPayouts({
        status: statusFilter === "ALL" ? "" : statusFilter,
        month: monthFilter,
        year: yearFilter,
      });
      setPayouts(response?.data || []);
      setTotals(response?.totals || {
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
        pendingCount: 0,
      });
    } catch (err) {
      setError(err.message || "Unable to load faculty payouts.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, monthFilter, yearFilter]);

  useEffect(() => {
    loadPayouts();
  }, [loadPayouts]);

  useEffect(() => {
    let mounted = true;
    async function loadFaculty() {
      try {
        const response = await getStaff();

const staffList = response?.data || [];

if (mounted) {
          setFaculty(staffList.filter((item) =>
            String(item.staffRole || "").toLowerCase() === "faculty" &&
            item.isActive !== false
          ));
        }
      } catch (err) {
        if (mounted) setError(err.message || "Unable to load faculty members.");
      }
    }
    loadFaculty();

return () => { mounted = false; };
  }, []);

const formatPayoutCurrency = (value) =>
    new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 2,
    }).format(Number(value || 0));

const monthName = (month) =>
    new Date(2000, Number(month) - 1, 1).toLocaleString("en", { month: "long" });

  async function handleCreatePayout(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await createFacultyPayout({
        staffId: Number(form.staffId),
        month: Number(form.month),
        year: Number(form.year),
        amount: Number(form.amount),
        status: form.status,
        paymentDate: form.paymentDate || null,
        paymentMethod: form.paymentMethod || null,
        transactionReference: form.transactionReference || null,
        remarks: form.remarks || null,
      });

      setSuccess("Faculty payout entry has been saved.");
      setShowForm(false);
      setForm({
        staffId: "",
        month: String(currentDate.getMonth() + 1),
        year: String(currentDate.getFullYear()),
        amount: "",
        status: "PENDING",
        paymentDate: "",
        paymentMethod: "",
        transactionReference: "",
        remarks: "",
      });
      await loadPayouts();
    } catch (err) {
      setError(err.message || "Unable to save payout. Check whether an entry already exists for this faculty member and month.");
    } finally {
      setSaving(false);
    }
  }

function handleStatusChange(payout) {
    const nextStatus = payout.status === "PAID" ? "PENDING" : "PAID";
    setPayoutToConfirm({ payout, nextStatus });
  }

  async function confirmStatusChange() {
    if (!payoutToConfirm) return;

const { payout, nextStatus } = payoutToConfirm;
    try {
      setUpdatingStatus(true);
      setError("");
      await updateFacultyPayoutStatus(payout.id, {
        status: nextStatus,
        paymentDate: nextStatus === "PAID"
          ? (payout.paymentDate || new Date().toISOString())
          : null,
      });
      setSuccess(`Payout status changed to ${nextStatus}.`);
      setPayoutToConfirm(null);
      await loadPayouts();
    } catch (err) {
      setError(err.message || "Unable to update payout status.");
    } finally {
      setUpdatingStatus(false);
    }
  }

const inputClass = "mt-1.5 w-full rounded-xl border border-[#E5DDE9] bg-white px-3.5 py-2.5 text-[13px] text-[#35213F] outline-none transition focus:border-[#9D80B2] focus:ring-2 focus:ring-[#F4EDF7]";

const labelClass = "text-[11px] font-extrabold uppercase tracking-[.1em] text-[#6B5878]";

return (
    <Panel className="p-6 sm:p-8">
<div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
<div>
<Eyebrow>Administration · Manual records</Eyebrow>
<h2 className="text-[26px] font-extrabold tracking-[-.045em] text-[#280047] sm:text-[29px]">
            Faculty payout
          </h2>
<p className="mt-2 text-[14px] leading-6 text-[#77758E]">
            Record and review monthly faculty payments. Amounts are entered manually.
          </p>
</div>
<button
          type="button"
          onClick={() => { setError(""); setSuccess(""); setShowForm(true); }}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#280047] px-4 py-3 text-[13px] font-extrabold text-white shadow-sm transition hover:bg-[#4A2865]"
        >
<Plus size={15} /> Add payout
        </button>
</div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#E9CBCD] bg-[#FFF5F5] px-4 py-3 text-[12px] text-[#A84952]">
<AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-xl border border-[#CDE8DE] bg-[#F0FAF6] px-4 py-3 text-[12px] font-semibold text-[#287A50]">
          {success}
        </div>
      )}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total payout", value: totals.totalAmount, color: "#280047", bg: "#F8F3FA" },
          { label: "Paid amount", value: totals.paidAmount, color: "#0055A5", bg: "#EEF3FA" },
          { label: "Pending amount", value: totals.pendingAmount, color: "#A8792B", bg: "#FFFAEF" },
          { label: "Awaiting payment", value: totals.pendingCount, count: true, color: "#BF1829", bg: "#FFF4F3" },
        ].map((item) => (
          <div key={item.label} className="rounded-[19px] border border-[#E9E1EC] p-4" style={{ background: item.bg }}>
<p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#89839A]">{item.label}</p>
<p className="mt-2 text-[23px] font-extrabold tracking-[-.04em]" style={{ color: item.color }}>
              {loading ? "—" : item.count ? Number(item.value || 0).toLocaleString("en-IN") : formatPayoutCurrency(item.value)}
            </p>
</div>
        ))}
      </div>
<div className="mb-4 flex flex-wrap items-end gap-3">
<label className="min-w-[145px] flex-1">
<span className={labelClass}>Month</span>
<select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className={inputClass}>
<option value="">All months</option>
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={String(index + 1)}>{monthName(index + 1)}</option>
            ))}
          </select>
</label>
<label className="min-w-[110px]">
<span className={labelClass}>Year</span>
<input type="number" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={inputClass} />
</label>
<label className="min-w-[145px] flex-1">
<span className={labelClass}>Status</span>
<select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
<option value="ALL">All statuses</option>
<option value="PENDING">Pending</option>
<option value="PAID">Paid</option>
</select>
</label>
<button type="button" onClick={loadPayouts} className="inline-flex items-center gap-2 rounded-xl border border-[#E5DDE9] bg-white px-4 py-[11px] text-[12px] font-bold text-[#4A2865] hover:bg-[#F8F3FA]">
<RefreshCw size={13} /> Refresh
        </button>
</div>
<div className="overflow-hidden rounded-[20px] border border-[#E9E1EC] bg-white">
<div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E1EC] bg-[#F8F3FA] px-4 py-4 sm:px-5">
<div>
<h3 className="text-[14px] font-extrabold text-[#280047]">Monthly payout history</h3>
<p className="mt-1 text-[11px] text-[#89839A]">Manually recorded faculty payout entries</p>
</div>
<span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#6B5878]">{payouts.length} records</span>
</div>

        {loading ? (
          <div className="p-8 text-center text-[13px] text-[#89839A]">Loading payout records…</div>
        ) : payouts.length === 0 ? (
          <div className="p-5">
<EmptyState icon={Wallet}>No faculty payout records match these filters.</EmptyState>
</div>
        ) : (
          <div className="overflow-x-auto">
<table className="w-full min-w-[850px] text-left">
<thead>
<tr className="border-b border-[#EEEAF2] bg-[#FCFAFD] text-[10px] font-extrabold uppercase tracking-[.12em] text-[#89839A]">
<th className="px-5 py-3.5">Faculty member</th>
<th className="px-4 py-3.5">Payout period</th>
<th className="px-4 py-3.5 text-right">Amount</th>
<th className="px-4 py-3.5">Payment details</th>
<th className="px-4 py-3.5">Status</th>
<th className="px-5 py-3.5 text-right">Action</th>
</tr>
</thead>
<tbody>
                {payouts.map((payout, index) => (
                  <tr key={payout.id} className={`border-b border-[#F0EEF5] last:border-0 ${index % 2 ? "bg-[#FCFAFD]" : "bg-white"}`}>
<td className="px-5 py-4">
<p className="text-[13px] font-extrabold text-[#35213F]">{payout.staff?.name || "Faculty member"}</p>
<p className="mt-1 text-[11px] text-[#89839A]">{payout.staff?.staffCode || "—"} · {payout.staff?.designation || "Faculty"}</p>
</td>
<td className="px-4 py-4 text-[12px] font-semibold text-[#51445B]">{monthName(payout.month)} {payout.year}</td>
<td className="px-4 py-4 text-right text-[13px] font-extrabold tabular-nums text-[#280047]">{formatPayoutCurrency(payout.amount)}</td>
<td className="px-4 py-4 text-[11px] leading-5 text-[#77758E]">
<p>{payout.paymentMethod || "Method not entered"}</p>
<p>{payout.paymentDate ? formatDate(payout.paymentDate) : "No payment date"}</p>
                      {payout.transactionReference && <p className="max-w-[150px] truncate">Ref: {payout.transactionReference}</p>}
                    </td>
<td className="px-4 py-4">
<span className={`inline-flex rounded-full border px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.08em] ${payout.status === "PAID" ? "border-[#D4E6F4] bg-[#EEF3FA] text-[#0055A5]" : "border-[#F0DDBB] bg-[#FFF8E9] text-[#A8792B]"}`}>
                        {payout.status}
                      </span>
</td>
<td className="px-5 py-4 text-right">
<button type="button" onClick={() => handleStatusChange(payout)} className="rounded-lg border border-[#E5DDE9] bg-white px-3 py-2 text-[11px] font-bold text-[#4A2865] transition hover:bg-[#F8F3FA]">
                        Mark {payout.status === "PAID" ? "pending" : "paid"}
                      </button>
</td>
</tr>
                ))}
              </tbody>
</table>
</div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1C0035]/55 p-3 backdrop-blur-sm sm:p-4">
<div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-faculty-payout-title"
            className="max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E9E1EC] bg-white p-4 shadow-[0_25px_80px_rgba(20,0,35,.28)] sm:max-h-[calc(100dvh-2rem)] sm:p-5"
          >
<div className="mb-3 flex items-start justify-between gap-3">
<div>
<Eyebrow>Manual entry</Eyebrow>
<h3 id="add-faculty-payout-title" className="text-xl font-extrabold tracking-[-.04em] text-[#280047]">Add faculty payout</h3>
<p className="mt-0.5 text-[11px] text-[#89839A]">Enter the payout details.</p>
</div>
<button type="button" onClick={() => setShowForm(false)} className="rounded-xl bg-[#F8F3FA] p-2 text-[#6B5878]" aria-label="Close form">
<X size={18}/>
</button>
</div>
<form onSubmit={handleCreatePayout} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
<label className="sm:col-span-2">
<span className={labelClass}>Faculty member *</span>
<select required value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className={inputClass}>
<option value="">Select faculty member</option>
                  {faculty.map((person) =>
<option key={person.id} value={person.id}>{person.name} ({person.staffCode})</option>)}
                </select>
</label>
<label>
<span className={labelClass}>Payout month *</span>
<select required value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className={inputClass}>
                  {Array.from({ length: 12 }, (_, index) =>
<option key={index + 1} value={String(index + 1)}>{monthName(index + 1)}</option>)}
                </select>
</label>
<label>
<span className={labelClass}>Payout year *</span>
<input required type="number" min="2000" max="2100" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className={inputClass}/>
</label>
<label>
<span className={labelClass}>Amount (CAD) *</span>
<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Enter amount" className={inputClass}/>
</label>
<label>
<span className={labelClass}>Status *</span>
<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
<option value="PENDING">Pending</option>
<option value="PAID">Paid</option>
</select>
</label>
<label>
<span className={labelClass}>Payment date</span>
<input type="date" value={form.paymentDate} onChange={(e) => setForm({ ...form, paymentDate: e.target.value })} className={inputClass}/>
</label>
<label>
<span className={labelClass}>Payment method</span>
<select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={inputClass}>
<option value="">Select method</option>
<option value="Bank Transfer">Bank Transfer</option>
<option value="Cheque">Cheque</option>
<option value="Cash">Cash</option>
<option value="Other">Other</option>
</select>
</label>
<label className="sm:col-span-2">
<span className={labelClass}>Transaction reference</span>
<input value={form.transactionReference} onChange={(e) => setForm({ ...form, transactionReference: e.target.value })} placeholder="Transaction / cheque reference" className={inputClass}/>
</label>
<label className="sm:col-span-2">
<span className={labelClass}>Remarks</span>
<textarea rows={2} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Optional notes" className={inputClass}/>
</label>
<div className="sticky bottom-0 mt-0 flex justify-end gap-2 border-t border-[#EEEAF2] bg-white pt-3 pb-1 sm:col-span-2">
<button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-[#E5DDE9] px-4 py-2.5 text-[12px] font-bold text-[#6B5878]">Cancel</button>
<button disabled={saving || !faculty.length} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-2.5 text-[12px] font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60">
<Save size={14}/>{saving ? "Saving…" : "Save payout"}
                </button>
</div>
</form>
</div>
</div>
      )}

      {payoutToConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#180027]/55 p-4 backdrop-blur-sm">
<div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payout-confirm-title"
            className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
<div className="h-1.5 bg-gradient-to-r from-[#280047] to-[#FAB23D]" />
<div className="p-5">
<div className="flex items-center justify-between">
<h3 id="payout-confirm-title" className="text-lg font-extrabold text-[#280047]">
                  Confirm status change
                </h3>
<button
                  type="button"
                  onClick={() => setPayoutToConfirm(null)}
                  disabled={updatingStatus}
                  aria-label="Close confirmation"
                  className="rounded-lg p-1.5 text-[#91889A] hover:bg-[#F5F1F7] disabled:opacity-50"
                >
<X size={18} />
</button>
</div>
<p className="mt-2 text-sm text-[#77758E]">
                Mark <span className="font-bold text-[#35213F]">{payoutToConfirm.payout.staff?.name || "this faculty payout"}</span> as{" "}
                <span className="font-bold text-[#280047]">{payoutToConfirm.nextStatus}</span>?
              </p>
<div className="mt-4 flex justify-end gap-2">
<button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => setPayoutToConfirm(null)}
                  className="rounded-lg border border-[#E5DDE9] px-4 py-2 text-xs font-bold text-[#6B5878] hover:bg-[#F8F3FA] disabled:opacity-50"
                >
                  Cancel
                </button>
<button
                  type="button"
                  disabled={updatingStatus}
                  onClick={confirmStatusChange}
                  className="rounded-lg bg-[#280047] px-4 py-2 text-xs font-bold text-white hover:bg-[#431064] disabled:opacity-60"
                >
                  {updatingStatus ? "Updating..." : "Confirm"}
                </button>
</div>
</div>
</div>
</div>
      )}
    </Panel>
  );
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);

const [loading, setLoading] = useState(true);

const [error, setError] = useState("");

const [lastUpdated, setLastUpdated] = useState(null);

const [searchTerm, setSearchTerm] = useState("");

const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

const response = await getDashboardOverview();

if (!response?.success) throw new Error("The dashboard API returned an unsuccessful response.");
      setDashboardData(response.data || {});
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadDashboard(); }, [loadDashboard]);

const stats = dashboardData?.statistics || {};

const metrics = useMemo(() => [
  {
    label: "Total students",
    value: stats.totalStudents,
    caption: "Registered profiles",
    icon: Users,
    color: "#76549A",
    soft: "#F8F3FA",
    glow: "#F8F3FA",
    href: "/students",
  },
  {
    label: "Active students",
    value: stats.activeStudents,
    caption: "Currently enrolled",
    icon: UserCheck,
    color: "#659276",
    soft: "#EEF5EF",
    glow: "#E9F2EB",
    href: "/students?status=active",
  },
  {
    label: "Inactive students",
    value: stats.inactiveStudents,
    caption: "Inactive profiles",
    icon: UserRound,
    color: "#B27A49",
    soft: "#F8F0E8",
    glow: "#F6EDE3",
    href: "/students?status=inactive",
  },
  {
    label: "Academic programs",
    value: stats.totalPrograms,
    caption: "Programs offered",
    icon: BookOpen,
    color: "#A8792B",
    soft: "#F8F3FA",
    glow: "#F8F3FA",
    href: "/programs",
  },
  {
    label: "Departments",
    value: stats.totalDepartments,
    caption: "Academic departments",
    icon: Building2,
    color: "#B16E7A",
    soft: "#F8EEF0",
    glow: "#F6EAED",
    href: "/departments",
  },
], [stats]);

const term = dashboardData?.activeAcademicTerm;

const departments = dashboardData?.departmentDistribution || [];

const students = dashboardData?.recentStudents || [];

const admissions = dashboardData?.admissions || {};

const tasks = dashboardData?.pendingTasks || [];

const events = dashboardData?.upcomingEvents || [];

const feesOverview = dashboardData?.feesOverview || {};

const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const filteredStudents = students.filter((student) => `${student.firstName || ""} ${student.lastName || ""} ${student.studentNumber || ""}`.toLowerCase().includes(searchTerm.toLowerCase()));

return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#F4EDF7_0%,_#F6F7FC_42%,_#F1F6F8_100%)] px-4 py-6 text-[#280047] sm:px-6 sm:py-7 xl:px-8">
<div className="mx-auto w-full max-w-[1600px] space-y-8">
<header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
<div>
<div className="mb-2 flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-[.2em] text-[#4A2865]">
<LayoutDashboard size={12}/> Administration <span className="text-[#C9BFCB]">/</span> Overview</div>
<h1 className="text-[34px] font-extrabold tracking-[-.065em] text-[#280047] sm:text-[42px]">Good day, Admin<span className="text-[#A8792B]">.</span>
</h1>
<p className="mt-1.5 text-[13px] text-[#77758E]">Your institution at a glance. Here's what needs your attention today.</p>
</div>
<div className="flex flex-wrap items-center gap-2.5">
<div className="hidden items-center gap-2 rounded-xl border border-[#E9E1EC] bg-white px-3.5 py-3 text-[13px] font-semibold text-[#786F7D] sm:flex">
<CalendarDays size={13} className="text-[#A8792B]"/>{today}</div>
<button onClick={loadDashboard} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#E4DCE8] bg-white px-4 py-3 text-[13px] font-bold text-[#4A2865] shadow-sm transition hover:bg-[#F8F4FA] disabled:opacity-60">
<RefreshCw size={13} className={loading ? "animate-spin" : ""}/>Refresh</button>
<Link href="/students" className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-4 py-3 text-[13px] font-bold !text-white shadow-[0_7px_16px_rgba(40,10,71,.18)] transition hover:bg-[#403781] hover:!text-white">
<Plus size={14}/>Add student</Link>
</div>
</header>

    {error && <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E9CBCD] bg-[#FFF5F5] px-4 py-3 text-[14px] text-[#A84952]">
<span className="flex items-center gap-2">
<AlertCircle size={14}/>{error}</span>
<button onClick={loadDashboard} className="font-bold underline">Try again</button>
</div>}

    <section className="relative isolate overflow-hidden rounded-[32px] bg-[radial-gradient(ellipse_at_85%_15%,_#6B5878_0%,_transparent_34%),linear-gradient(125deg,#1C0035_0%,#280047_58%,#4A2865_100%)] px-6 py-7 text-white shadow-[0_24px_60px_rgba(35,31,83,.22)] ring-1 ring-white/10 sm:px-8 sm:py-9 lg:px-10">
<div className="pointer-events-none absolute -right-20 -top-36 h-[390px] w-[390px] rounded-full border border-white/[.11]"/>
<div className="pointer-events-none absolute right-8 -top-24 h-[290px] w-[290px] rounded-full border border-white/[.08]"/>
<div className="pointer-events-none absolute -bottom-32 left-[35%] h-72 w-72 rounded-full bg-[#FAB23D]/10 blur-3xl"/>
<div className="pointer-events-none absolute right-[27%] top-0 h-full w-px bg-white/[.06]"/>
<div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
<div className="max-w-2xl">
<div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FAB23D]/25 bg-[#FAB23D]/10 px-3 py-1.5 text-[14px] font-extrabold uppercase tracking-[.19em] text-[#FFD27A]">
<Sparkles size={11}/> Institutional overview</div>
<h2 className="max-w-xl text-[30px] font-extrabold leading-[1.14] tracking-[-.045em] sm:text-[40px]">A Clearer Perspective on Your Campus.</h2>
<p className="mt-3 max-w-xl text-[13px] leading-6 text-white/60">Bring student activity, admissions, academic programs and daily operations together in one considered workspace.</p>
<div className="mt-6 flex flex-wrap gap-2">
<Link href="/admissions" className="inline-flex items-center gap-2 rounded-xl bg-[#FAB23D] px-4 py-2.5 text-[13px] font-extrabold text-[#280047] transition hover:bg-[#FFD27A]">Review admissions <ArrowUpRight size={13}/>
</Link>
<Link href="/students" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.07] px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/[.13]">Student directory <ArrowUpRight size={13}/>
</Link>
</div>
</div>
<div className="w-full rounded-[24px] border border-white/[.16] bg-gradient-to-br from-white/[.14] to-white/[.045] p-6 shadow-[0_16px_38px_rgba(10,8,35,.16)] backdrop-blur-md lg:w-[260px]">
<div className="flex items-center justify-between">
<span className="text-[14px] font-extrabold uppercase tracking-[.16em] text-white/45">Current academic term</span>
<GraduationCap size={18} className="text-[#FAB23D]"/>
</div>
<p className="mt-4 text-[20px] font-bold tracking-[-.03em] text-white">{term?.name || "No active term"}</p>
<div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[14px] text-white/50">
<span className="h-1.5 w-1.5 rounded-full bg-[#8BC49A]"/>Academic workspace</div>
</div>
</div>
</section>
<section>
<div className="mb-4 flex flex-wrap items-end justify-between gap-2">
<div>
<Eyebrow>At a glance</Eyebrow>
<h2 className="text-[20px] font-bold tracking-[-.04em] text-[#280047]">Institutional performance</h2>
</div>
<span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#8E8791]">
<span className="h-1.5 w-1.5 rounded-full bg-[#6C9A7B]"/>{lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}` : "Live database figures"}</span>
</div>
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{metrics.map((item) =>
<MetricCard key={item.label} item={item} loading={loading}/>)}</div>
</section>
<AnalyticsCharts departments={departments} admissions={admissions}/>
<FeesOverviewPanel fees={feesOverview} loading={loading}/>
<FacultyPayoutPanel />
<section className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-[1.2fr_.8fr]">
<div className="space-y-4">
<div className="flex flex-wrap items-center justify-between gap-4">
<div>
<Eyebrow>Student records</Eyebrow>
<h2 className="text-[20px] font-bold tracking-[-.04em] text-[#280047]">Recently enrolled</h2>
</div>
<div className="relative">
<Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A69CA9]"/>
<input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search students" className="w-[180px] rounded-xl border border-[#E9E1EC] bg-white py-2.5 pl-8 pr-3 text-[13px] outline-none transition placeholder:text-[#B1A9B3] focus:border-[#BCA9CA] sm:w-[220px]"/>
</div>
</div>
<StudentsPanel students={filteredStudents}/>
</div>
<TasksPanel tasks={tasks}/>
</section>
<section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-[1.05fr_.95fr]">
<EventsPanel events={events}/>
<Panel className="relative overflow-hidden p-6 sm:p-7">
<div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#F4EDF7] opacity-70 blur-3xl"/>
<div className="relative">
<div className="mb-5 flex items-start justify-between gap-3">
<div>
<Eyebrow>Your workspace</Eyebrow>
<h3 className="mt-1 text-[21px] font-extrabold tracking-[-.045em] text-[#280047]">Quick access</h3>
<p className="mt-1 text-[13px] text-[#89839A]">Your most-used administration areas, one click away.</p>
</div>
<span className="shrink-0 rounded-full border border-[#E9E1EC] bg-[#F8F6FC] px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-[#6B5878]">04 SHORTCUTS</span>
</div>
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{QUICK_LINKS.map((item, index) => { const Icon = item.icon;

const tones = { purple: { shell: "bg-[#F4EDF7]", icon: "text-[#280047]", line: "group-hover:bg-[#280047]" }, gold: { shell: "bg-[#FBF3E5]", icon: "text-[#A8792B]", line: "group-hover:bg-[#A8792B]" }, blue: { shell: "bg-[#EDF5F8]", icon: "text-[#A8792B]", line: "group-hover:bg-[#A8792B]" }, green: { shell: "bg-[#EEF5EF]", icon: "text-[#659276]", line: "group-hover:bg-[#659276]" } };

const tone = tones[item.tone] || tones.purple;

return <Link key={item.title} href={item.href} className="group relative flex min-h-[126px] items-center gap-4 overflow-hidden rounded-[21px] border border-[#E9E1EC] bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-[#D2C9E8] hover:shadow-[0_14px_30px_rgba(41,35,92,.08)] sm:p-5">
<span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] ${tone.shell} ${tone.icon}`}>
<Icon size={21} strokeWidth={2.1}/>
</span>
<span className="min-w-0 flex-1">
<span className="mb-1 block text-[10px] font-extrabold tracking-[.16em] text-[#B2AABD]">0{index + 1}</span>
<span className="block text-[14px] font-extrabold text-[#35213F] transition group-hover:text-[#280047]">{item.title}</span>
<span className="mt-1 block text-[12px] leading-[1.45] text-[#89839A]">{item.detail}</span>
</span>
<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7F6FA] text-[#A59CAD] transition group-hover:bg-[#F4EDF7] group-hover:text-[#280047]">
<ArrowUpRight size={14}/>
</span>
<span className={`absolute bottom-0 left-5 right-5 h-[2px] origin-left scale-x-0 rounded-full bg-[#280047] transition-transform duration-300 group-hover:scale-x-100 ${tone.line}`}/>
</Link>; })}</div>
<div className="mt-5 flex items-start gap-3 rounded-[18px] border border-[#E9E1EC] bg-[#F8F3FA] p-4">
<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#4A2865] shadow-sm">
<Activity size={15}/>
</span>
<div className="min-w-0">
<p className="text-[12px] font-extrabold text-[#514457]">Dashboard data connection</p>
<p className="mt-1 text-[11px] leading-[1.6] text-[#91899A]">{lastUpdated ? `Last refreshed at ${lastUpdated.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}. Figures are retrieved from the SIS database.` : "Dashboard figures will appear here once the database responds."}</p>
</div>
<span className="ml-auto mt-1 flex shrink-0 items-center gap-1.5 text-[10px] font-bold text-[#659276]">
<span className="h-1.5 w-1.5 rounded-full bg-[#79AD8A]"/>LIVE</span>
</div>
</div>
</Panel>
</section>
<footer className="flex flex-col justify-between gap-2 border-t border-[#E8E1DC] pt-4 text-[14px] text-[#85829A] sm:flex-row">
<span>PI-NC Student Information System</span>
<span>Academic administration workspace · {new Date().getFullYear()}</span>
</footer>
</div>
</main>;
}
