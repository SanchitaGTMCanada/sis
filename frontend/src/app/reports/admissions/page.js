
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Hourglass,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle,
  ListChecks,
  AlertCircle,
} from "lucide-react";

import { getDashboardOverview } from "@/lib/api";

const STATUS_CONFIG = [
  {
    key: "PENDING",
    label: "Pending",
    description: "Awaiting initial review",
    color: "#D99A35",
    background: "#FBF3E5",
    icon: Clock3,
  },
  {
    key: "UNDER_REVIEW",
    label: "Under Review",
    description: "Currently being evaluated",
    color: "#4A2865",
    background: "#F1ECF4",
    icon: Hourglass,
  },
  {
    key: "APPROVED",
    label: "Approved",
    description: "Applications accepted",
    color: "#479675",
    background: "#EAF4EF",
    icon: CheckCircle2,
  },
  {
    key: "REJECTED",
    label: "Rejected",
    description: "Applications declined",
    color: "#CE6868",
    background: "#FBECEE",
    icon: XCircle,
  },
  {
    key: "WAITLISTED",
    label: "Waitlisted",
    description: "Awaiting further decision",
    color: "#4A2865",
    background: "#F7F5F9",
    icon: ListChecks,
  },
];

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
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
    <div className="relative overflow-hidden rounded-[20px] border border-[#E8E1EC] bg-white p-5 shadow-[0_8px_25px_rgba(40,10,71,.035)] transition hover:-translate-y-1 hover:shadow-[0_15px_30px_rgba(40,10,71,.07)]">
      <div
        className="absolute -right-8 -top-9 h-28 w-28 rounded-full opacity-60"
        style={{ background }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.1em] text-[#817887]">
            {title}
          </p>

          <p className="mt-4 text-3xl font-bold leading-none tracking-tight text-[#280047]">
            {formatNumber(value)}
          </p>

          <p className="mt-3 text-sm text-[#817887]">
            {description}
          </p>
        </div>

        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background, color }}
        >
          <Icon size={20} />
        </span>
      </div>

      <span
        className="absolute bottom-0 left-0 h-[3px] w-full opacity-60"
        style={{ background: color }}
      />
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-[.16em] text-[#4A2865]">
        {eyebrow}
      </p>

      <h2 className="text-xl font-bold tracking-tight text-[#280047]">
        {title}
      </h2>

      {description && (
        <p className="mt-1.5 text-sm leading-6 text-[#817887]">
          {description}
        </p>
      )}
    </div>
  );
}

function StatusRow({ item, count, total }) {
  const percentage = total ? (count / total) * 100 : 0;
  const Icon = item.icon;

  return (
    <div className="rounded-xl border border-[#F0EBF2] p-4 transition hover:border-[#D8CADD]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              color: item.color,
              background: item.background,
            }}
          >
            <Icon size={17} />
          </span>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#44374D]">
              {item.label}
            </p>

            <p className="mt-1 text-xs text-[#817887]">
              {item.description}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-lg font-bold text-[#280047]">
            {formatNumber(count)}
          </p>

          <p className="text-sm font-medium text-[#817887]">
            {percentage.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#F1ECF4]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${percentage}%`,
            background: item.color,
          }}
        />
      </div>
    </div>
  );
}

function DonutChart({ statuses, total }) {
  const gradient = useMemo(() => {
    if (!total) return "#EEE9F1 0deg 360deg";

    let currentDegree = 0;

    const segments = statuses.map((item) => {
      const count = Number(item.count || 0);
      const degrees = (count / total) * 360;

      const segment = `${item.color} ${currentDegree}deg ${
        currentDegree + degrees
      }deg`;

      currentDegree += degrees;

      return segment;
    });

    return segments.join(", ");
  }, [statuses, total]);

  return (
    <div className="relative mx-auto flex h-[210px] w-[210px] items-center justify-center">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(${gradient})`,
        }}
      />

      <div className="absolute inset-[23px] flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-[#817887]">
          Applications
        </p>

        <p className="mt-2 text-3xl font-bold leading-none tracking-tight text-[#280047]">
          {formatNumber(total)}
        </p>

        <p className="mt-2 text-xs font-medium text-[#817887]">
          Total records
        </p>
      </div>
    </div>
  );
}

export default function AdmissionsReportsPage() {
  const [admissions, setAdmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadAdmissions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getDashboardOverview();

      if (!response?.success) {
        throw new Error("Unable to retrieve admission report data.");
      }

      setAdmissions(response.data?.admissions || {});
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Admissions report error:", err);
      setError(err.message || "Unable to load admissions reports.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAdmissions();
  }, [loadAdmissions]);

  const reportData = useMemo(() => {
    const statuses = STATUS_CONFIG.map((item) => ({
      ...item,
      count: Number(admissions?.[item.key] || 0),
    }));

    const total = statuses.reduce(
      (sum, item) => sum + item.count,
      0
    );

    const approved =
      statuses.find((item) => item.key === "APPROVED")?.count || 0;

    const rejected =
      statuses.find((item) => item.key === "REJECTED")?.count || 0;

    const pending =
      statuses.find((item) => item.key === "PENDING")?.count || 0;

    const underReview =
      statuses.find((item) => item.key === "UNDER_REVIEW")?.count || 0;

    const waitlisted =
      statuses.find((item) => item.key === "WAITLISTED")?.count || 0;

    const decided = approved + rejected;

    const approvalRate = decided
      ? (approved / decided) * 100
      : 0;

    const awaitingDecision = pending + underReview + waitlisted;

    return {
      statuses,
      total,
      approved,
      rejected,
      pending,
      underReview,
      waitlisted,
      decided,
      approvalRate,
      awaitingDecision,
    };
  }, [admissions]);

  const stats = [
    {
      title: "Total Applications",
      value: reportData.total,
      description: "All recorded applications",
      icon: ClipboardList,
      color: "#4A2865",
      background: "#F7F5F9",
    },
    {
      title: "Approved",
      value: reportData.approved,
      description: "Successfully approved",
      icon: CheckCircle2,
      color: "#479675",
      background: "#EAF4EF",
    },
    {
      title: "Pending",
      value: reportData.pending,
      description: "Awaiting initial review",
      icon: Clock3,
      color: "#D99A35",
      background: "#FBF3E5",
    },
    {
      title: "Under Review",
      value: reportData.underReview,
      description: "Currently under evaluation",
      icon: Hourglass,
      color: "#4A2865",
      background: "#F1ECF4",
    },
    {
      title: "Rejected",
      value: reportData.rejected,
      description: "Applications declined",
      icon: XCircle,
      color: "#CE6868",
      background: "#FBECEE",
    },
    {
      title: "Waitlisted",
      value: reportData.waitlisted,
      description: "Awaiting further decision",
      icon: Users,
      color: "#4A2865",
      background: "#F7F5F9",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F5F9] px-4 py-6 sm:px-6 sm:py-8 xl:px-9">
      <div className="mx-auto max-w-[1550px] space-y-7">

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

            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.17em] text-[#4A2865]">
              <span className="h-2 w-2 rounded-full bg-[#F0B556]" />
              Reporting Workspace
              <span className="text-[#B8AFBE]">/</span>
              Admissions
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#280047] sm:text-4xl">
              Admissions Reports
              <span className="text-[#F0B556]">.</span>
            </h1>

            <p className="mt-2 max-w-2xl text-base leading-6 text-[#817887]">
              Monitor application volume, admission decisions and the
              current application pipeline.
            </p>
          </div>

          <button
            onClick={() => loadAdmissions(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-[#E8E1EC] bg-white px-5 text-sm font-semibold text-[#280047] shadow-sm transition hover:border-[#D8CADD] hover:bg-[#FBF8FD] disabled:opacity-50 lg:self-center"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Report
          </button>
        </header>

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[25px] bg-gradient-to-r from-[#1C0035] via-[#280047] to-[#4A2865] px-6 py-7 text-white shadow-[0_20px_50px_rgba(40,10,71,.14)] sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-16 -top-32 h-[320px] w-[320px] rounded-full border border-white/[.09]" />
          <div className="pointer-events-none absolute -right-5 -top-20 h-[240px] w-[240px] rounded-full border border-white/[.07]" />

          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F0B556]/25 bg-[#F0B556]/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[.14em] text-[#F0B556]">
                <TrendingUp size={14} />
                Admissions Intelligence
              </span>

              <h2 className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                Understand your admission pipeline.
                <br />
                <span className="font-medium text-white/65">
                  Track every application status.
                </span>
              </h2>

              <p className="mt-3 max-w-xl text-base leading-6 text-white/60">
                Get a consolidated view of submitted applications,
                decisions and applications awaiting action.
              </p>
            </div>

            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-[22px] border border-white/10 bg-white/[.06] md:flex">
              <ClipboardList
                size={48}
                strokeWidth={1.2}
                className="text-[#F0B556]"
              />
            </div>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-base text-red-700">
            <span className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </span>

            <button
              onClick={() => loadAdmissions(true)}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="space-y-5">
          <SectionHeading
            eyebrow="Application overview"
            title="Admission Summary"
            description="Current application counts grouped by admission status."
          />

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-[135px] animate-pulse rounded-[20px] border border-[#E8E1EC] bg-white"
                />
              ))}
            </div>
          ) : !error ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </div>
          ) : null}
        </section>

        {/* CHARTS */}
        {!loading && !error && (
          <>
            <section className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">

              {/* DONUT CHART */}
              <div className="rounded-[22px] border border-[#E8E1EC] bg-white p-6 shadow-[0_10px_30px_rgba(40,10,71,.035)]">
                <SectionHeading
                  eyebrow="Visual breakdown"
                  title="Application Distribution"
                  description="Share of applications across all admission statuses."
                />

                <div className="mt-7">
                  <DonutChart
                    statuses={reportData.statuses}
                    total={reportData.total}
                  />
                </div>

                <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-4">
                  {reportData.statuses.map((item) => (
                    <div
                      key={item.key}
                      className="flex min-w-0 items-center gap-2"
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ background: item.color }}
                      />

                      <span className="truncate text-sm font-medium text-[#817887]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* STATUS BREAKDOWN */}
              <div className="rounded-[22px] border border-[#E8E1EC] bg-white p-6 shadow-[0_10px_30px_rgba(40,10,71,.035)]">
                <SectionHeading
                  eyebrow="Detailed status report"
                  title="Application Status Breakdown"
                  description="Compare the number and percentage of applications in each stage."
                />

                <div className="mt-7 space-y-3">
                  {reportData.statuses.map((item) => (
                    <StatusRow
                      key={item.key}
                      item={item}
                      count={item.count}
                      total={reportData.total}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* DECISION SUMMARY */}
            <section className="grid gap-5 lg:grid-cols-3">

              <div className="rounded-[22px] border border-[#DDEDE3] bg-gradient-to-br from-[#F0F8F2] to-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#479675] shadow-sm">
                  <CheckCircle2 size={21} />
                </span>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[.13em] text-[#6D9A7D]">
                  Approval Rate
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-[#285E43]">
                  {reportData.approvalRate.toFixed(1)}%
                </p>

                <p className="mt-2 text-sm leading-5 text-[#82988A]">
                  Approved applications divided by decided applications
                  (approved plus rejected).
                </p>
              </div>

              <div className="rounded-[22px] border border-[#F0E5D3] bg-gradient-to-br from-[#FBF4E8] to-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#C28B32] shadow-sm">
                  <Hourglass size={21} />
                </span>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[.13em] text-[#B48A48]">
                  Awaiting Decision
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-[#815B23]">
                  {formatNumber(reportData.awaitingDecision)}
                </p>

                <p className="mt-2 text-sm leading-5 text-[#A18D70]">
                  Combined pending, under-review and waitlisted applications.
                </p>
              </div>

              <div className="rounded-[22px] border border-[#E8E1EC] bg-gradient-to-br from-[#F7F5F9] to-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#4A2865] shadow-sm">
                  <FileText size={21} />
                </span>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[.13em] text-[#4A2865]">
                  Decisions Recorded
                </p>

                <p className="mt-2 text-3xl font-bold tracking-tight text-[#280047]">
                  {formatNumber(reportData.decided)}
                </p>

                <p className="mt-2 text-sm leading-5 text-[#9889A5]">
                  Combined approved and rejected applications.
                </p>
              </div>
            </section>

            {/* ADMISSION STATUS TABLE */}
            <section className="overflow-hidden rounded-[22px] border border-[#E8E1EC] bg-white shadow-[0_10px_30px_rgba(40,10,71,.035)]">

              <div className="flex flex-col justify-between gap-3 border-b border-[#F0EBF2] p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-2 text-sm font-semibold uppercase tracking-[.16em] text-[#4A2865]">
                    Report Details
                  </p>

                  <h2 className="text-2xl font-bold tracking-tight text-[#280047]">
                    Admission Status Report
                  </h2>

                  <p className="mt-2 text-base text-[#817887]">
                    Consolidated application counts from the SIS database.
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F7F5F9] px-4 py-2.5 text-sm font-semibold text-[#4A2865]">
                  <BarChart3 size={17} />
                  STATUS SUMMARY
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left">
                  <thead>
                    <tr className="bg-[#FAF8FB] text-sm font-semibold uppercase tracking-[.1em] text-[#817887]">
                      <th className="px-8 py-5">
                        Admission Status
                      </th>

                      <th className="px-8 py-5 text-right">
                        Applications
                      </th>

                      <th className="px-8 py-5 text-right">
                        Percentage
                      </th>

                      <th className="px-8 py-5">
                        Distribution
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {reportData.statuses.map((item) => {
                      const percentage = reportData.total
                        ? (item.count / reportData.total) * 100
                        : 0;

                      return (
                        <tr
                          key={item.key}
                          className="border-t border-[#F2EDF3] transition hover:bg-[#FCFAFD]"
                        >
                          <td className="px-8 py-5">
                            <span className="flex items-center gap-4">
                              <span
                                className="h-3.5 w-3.5 shrink-0 rounded-full"
                                style={{ background: item.color }}
                              />

                              <span className="text-base font-semibold text-[#514457]">
                                {item.label}
                              </span>
                            </span>
                          </td>

                          <td className="px-8 py-5 text-right text-lg font-bold tabular-nums text-[#280047]">
                            {formatNumber(item.count)}
                          </td>

                          <td className="px-8 py-5 text-right text-base font-semibold tabular-nums text-[#766A7E]">
                            {percentage.toFixed(1)}%
                          </td>

                          <td className="w-[25%] px-8 py-5">
                            <div className="h-3 overflow-hidden rounded-full bg-[#F1ECF4]">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${percentage}%`,
                                  background: item.color,
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    <tr className="border-t border-[#E8E1EC] bg-[#FAF8FB]">
                      <td className="px-8 py-5 text-base font-bold uppercase tracking-wider text-[#514457]">
                        Total
                      </td>

                      <td className="px-8 py-5 text-right text-lg font-bold text-[#280047]">
                        {formatNumber(reportData.total)}
                      </td>

                      <td className="px-8 py-5 text-right text-base font-bold text-[#280047]">
                        {reportData.total ? "100.0%" : "0.0%"}
                      </td>

                      <td className="px-8 py-5" />
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* REPORT DATA SOURCE */}
            <div className="flex items-start gap-4 rounded-[18px] border border-[#E8E1EC] bg-white p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F9] text-[#4A2865]">
                <AlertCircle size={21} />
              </span>

              <div>
                <p className="text-base font-bold text-[#514457]">
                  Report Data Source
                </p>

                <p className="mt-2 text-base leading-7 text-[#817887]">
                  These figures are retrieved from the Admissions section
                  of your SIS dashboard API and grouped by application
                  status. Individual application details, monthly trends
                  and program-wise reports require the detailed admissions
                  records API.
                </p>
              </div>
            </div>
          </>
        )}

        {/* FOOTER */}
        <footer className="flex flex-col justify-between gap-2 border-t border-[#E8E1EC] pt-5 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-[#817887]">
            PI-NC · Student Information System
          </p>

          <p className="text-xs text-[#817887]">
            Admissions Reporting & Analytics
            {lastUpdated &&
              ` · Updated ${lastUpdated.toLocaleTimeString("en-IN", {
                hour: "numeric",
                minute: "2-digit",
              })}`}
          </p>
        </footer>
      </div>
    </main>
  );
}
