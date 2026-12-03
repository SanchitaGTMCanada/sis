
"use client";

import Link from "next/link";
import {
  Plus,
  ArrowUpRight,
  ArrowRight,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Wallet,
  CalendarDays,
  Clock3,
  CheckCircle2,
  TrendingUp,
  UserPlus,
  FileText,
  Building2,
  MoreHorizontal,
  ChevronRight,
  BookMarked,
  Activity,
  Sparkles,
} from "lucide-react";

const stats = [
  {
    title: "Total Students",
    value: "1,250",
    change: "+12.5%",
    description: "Compared to last year",
    icon: Users,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Total Admissions",
    value: "486",
    change: "+8.2%",
    description: "Current academic year",
    icon: UserPlus,
    color: "bg-amber-100 text-amber-700",
  },
  {
    title: "Active Programs",
    value: "18",
    change: "+2",
    description: "Across all departments",
    icon: BookOpen,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Graduates",
    value: "245",
    change: "+15.3%",
    description: "Previous academic year",
    icon: GraduationCap,
    color: "bg-emerald-100 text-emerald-700",
  },
];

const enrollmentData = [
  { month: "Jan", students: 45 },
  { month: "Feb", students: 62 },
  { month: "Mar", students: 55 },
  { month: "Apr", students: 78 },
  { month: "May", students: 65 },
  { month: "Jun", students: 90 },
  { month: "Jul", students: 72 },
  { month: "Aug", students: 100 },
  { month: "Sep", students: 82 },
  { month: "Oct", students: 115 },
  { month: "Nov", students: 95 },
  { month: "Dec", students: 125 },
];

const departments = [
  { name: "Computer Science", students: 420, percentage: 84 },
  { name: "Business Administration", students: 310, percentage: 62 },
  { name: "Engineering", students: 245, percentage: 49 },
  { name: "Arts & Humanities", students: 180, percentage: 36 },
  { name: "Other Departments", students: 95, percentage: 19 },
];

const admissionStages = [
  { label: "Applications Received", count: 486, percentage: 100 },
  { label: "Under Review", count: 124, percentage: 26 },
  { label: "Approved", count: 268, percentage: 55 },
  { label: "Pending Documents", count: 64, percentage: 13 },
  { label: "Rejected", count: 30, percentage: 6 },
];

const activities = [
  {
    title: "New student registered",
    description: "Olivia Johnson registered for Computer Science",
    time: "10 minutes ago",
    icon: UserPlus,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Admission approved",
    description: "Admission application #ADM-2026-1048 approved",
    time: "35 minutes ago",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Academic record updated",
    description: "Semester 4 results have been updated",
    time: "1 hour ago",
    icon: BookMarked,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "New program added",
    description: "Data Science program added to the catalogue",
    time: "3 hours ago",
    icon: BookOpen,
    color: "bg-amber-100 text-amber-700",
  },
];

const tasks = [
  {
    title: "Review pending admissions",
    detail: "24 applications waiting for review",
    priority: "High",
    icon: ClipboardList,
  },
  {
    title: "Verify student documents",
    detail: "12 student documents need verification",
    priority: "Medium",
    icon: FileText,
  },
  {
    title: "Update semester timetable",
    detail: "Semester 2 timetable is incomplete",
    priority: "Medium",
    icon: CalendarDays,
  },
];

const events = [
  {
    day: "05",
    month: "DEC",
    title: "Faculty Meeting",
    time: "10:00 AM - 11:30 AM",
    location: "Conference Room",
  },
  {
    day: "08",
    month: "DEC",
    title: "Student Orientation",
    time: "09:00 AM - 12:00 PM",
    location: "Main Auditorium",
  },
  {
    day: "12",
    month: "DEC",
    title: "Semester Examination",
    time: "10:00 AM onwards",
    location: "Examination Hall",
  },
];

const quickLinks = [
  {
    title: "Add Student",
    description: "Create a student profile",
    href: "/students",
    icon: UserPlus,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Admissions",
    description: "Manage applications",
    href: "/admissions",
    icon: ClipboardList,
    color: "bg-amber-100 text-amber-700",
  },
  {
    title: "Programs",
    description: "Manage courses",
    href: "/programs",
    icon: BookOpen,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Academic Records",
    description: "Manage student grades",
    href: "/academic-records",
    icon: GraduationCap,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Timetable",
    description: "View class schedules",
    href: "/timetable",
    icon: CalendarDays,
    color: "bg-pink-100 text-pink-700",
  },
  {
    title: "Finance",
    description: "Manage student fees",
    href: "/finance",
    icon: Wallet,
    color: "bg-orange-100 text-orange-700",
  },
];

function SectionTitle({ title, subtitle, action, href = "#" }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-bold text-[#280A47]">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        )}
      </div>

      {action && (
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#70439A] transition hover:text-[#F0B556]"
        >
          {action}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(40,10,71,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_4px_24px_rgba(40,10,71,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
          <Icon size={21} />
        </div>

        <button
          type="button"
          aria-label={`More options for ${item.title}`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">{item.title}</p>
        <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#280A47]">
          {item.value}
        </h3>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
          <TrendingUp size={12} />
          {item.change}
        </span>
        <span className="text-[11px] text-slate-400">{item.description}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const maxEnrollment = Math.max(
    ...enrollmentData.map((item) => item.students)
  );

  return (
    <div className="min-h-screen w-full bg-[#F8F6FB] px-2 py-5 sm:px-3 lg:px-4">
      <div className="w-full space-y-6">

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#280A47] via-[#42166B] to-[#60328A] p-6 text-white shadow-xl sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border-[45px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-64 w-64 rounded-full bg-[#F0B556]/10 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F8D99E]">
                <Sparkles size={14} />
                Student Information System
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Welcome to your Dashboard
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-purple-100 sm:text-base">
                Manage students, admissions, academic activities and
                institutional performance from one central workspace.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-purple-100">
                <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                  <CalendarDays size={15} className="text-[#F0B556]" />
                  Academic Year 2026–2027
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2">
                  <Activity size={15} className="text-[#F0B556]" />
                  Institutional Overview
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/students"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F0B556] px-4 py-3 text-xs font-bold text-[#280A47] shadow-lg shadow-black/10 transition hover:bg-[#F6C775]"
              >
                <Plus size={16} />
                Add New Student
              </Link>

              <Link
                href="/admissions"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                View Admissions
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <SectionTitle
            title="Institutional Overview"
            subtitle="A snapshot of your institution's performance"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>
        </section>

        {/* Enrollment and Departments */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <SectionTitle
              title="Enrollment Trends"
              subtitle="Monthly student enrollment overview"
              action="View Reports"
              href="/reports"
            />

            <div className="mb-6 flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-slate-500">Total enrollments</p>
                <p className="mt-1 text-2xl font-bold text-[#280A47]">
                  1,084
                </p>
              </div>

              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                +12.5% this year
              </span>
            </div>

            <div className="flex h-[230px] items-end justify-between gap-2 border-b border-slate-100 px-1 pt-4">
              {enrollmentData.map((item) => (
                <div
                  key={item.month}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      title={`${item.students} enrollments`}
                      className="w-full max-w-[32px] rounded-t-lg bg-gradient-to-t from-[#70439A] to-[#B18AD2] transition-all duration-300 hover:from-[#F0B556] hover:to-[#F6D99D]"
                      style={{
                        height: `${(item.students / maxEnrollment) * 100}%`,
                        minHeight: "8px",
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="Department Distribution"
              subtitle="Students by department"
            />

            <div className="space-y-5">
              {departments.map((department, index) => (
                <div key={department.name}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                      {department.name}
                    </span>
                    <span className="text-xs font-bold text-[#280A47]">
                      {department.students}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        index === 0
                          ? "bg-[#70439A]"
                          : index === 1
                            ? "bg-[#F0B556]"
                            : index === 2
                              ? "bg-[#6598C9]"
                              : index === 3
                                ? "bg-[#69A995]"
                                : "bg-[#D28A9A]"
                      }`}
                      style={{ width: `${department.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/programs"
              className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-[#E9DDF2] py-3 text-xs font-semibold text-[#70439A] transition hover:bg-[#F8F3FC]"
            >
              View All Departments
              <ArrowRight size={14} />
            </Link>
          </Card>
        </section>

        {/* Admissions and Activity */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card>
            <SectionTitle
              title="Admissions Pipeline"
              subtitle="Current application status"
              action="Manage Admissions"
              href="/admissions"
            />

            <div className="space-y-5">
              {admissionStages.map((stage, index) => (
                <div key={stage.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      {stage.label}
                    </span>
                    <span className="text-xs font-bold text-[#280A47]">
                      {stage.count}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        index === 0
                          ? "bg-[#70439A]"
                          : index === 1
                            ? "bg-[#E6B44E]"
                            : index === 2
                              ? "bg-emerald-500"
                              : index === 3
                                ? "bg-blue-400"
                                : "bg-rose-400"
                      }`}
                      style={{ width: `${stage.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="Recent Activity"
              subtitle="Latest updates across your institution"
              action="View All"
              href="/activity"
            />

            <div className="space-y-5">
              {activities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div key={index} className="flex gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.color}`}
                    >
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-[#280A47]">
                        {activity.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {activity.description}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>

        {/* Tasks and Events */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card>
            <SectionTitle
              title="Pending Tasks & Alerts"
              subtitle="Items that need your attention"
              action="View All Tasks"
              href="/tasks"
            />

            <div className="space-y-3">
              {tasks.map((task, index) => {
                const Icon = task.icon;

                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-[#DCC9EB] hover:bg-[#FCFAFE]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EFFA] text-[#70439A]">
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-[#280A47]">
                        {task.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {task.detail}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        task.priority === "High"
                          ? "bg-rose-50 text-rose-600"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="Upcoming Events"
              subtitle="Important dates and activities"
              action="View Calendar"
              href="/timetable"
            />

            <div className="space-y-3">
              {events.map((event, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-3 transition hover:border-[#DCC9EB] hover:bg-[#FCFAFE]"
                >
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#F5EFFA]">
                    <span className="text-lg font-bold leading-none text-[#280A47]">
                      {event.day}
                    </span>
                    <span className="mt-1 text-[9px] font-bold tracking-wider text-[#9A7AB3]">
                      {event.month}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-bold text-[#280A47]">
                      {event.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock3 size={12} />
                      {event.time}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                      <Building2 size={12} />
                      {event.location}
                    </p>
                  </div>

                  <ChevronRight size={17} className="shrink-0 text-slate-400" />
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Quick Access */}
        <section>
          <SectionTitle
            title="Quick Access"
            subtitle="Frequently used modules and shortcuts"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_4px_24px_rgba(40,10,71,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#DCC9EB] hover:shadow-lg"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color} transition group-hover:scale-105`}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#280A47]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-slate-300 transition group-hover:text-[#70439A]"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-5 text-center sm:flex-row sm:text-left">
          <p className="text-[11px] text-slate-400">
            Student Information System · Academic Year 2026–2027
          </p>
          <p className="text-[11px] text-slate-400">
            Designed for efficient academic management
          </p>
        </div>
      </div>
    </div>
  );
}
