"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileCheck2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  apiRequest,
  getPracticumCompletionApprovals,
  reviewPracticumCompletion,
} from "@/lib/api";

const TABS = [
  { id: "placements", label: "Placements", icon: Building2 },
  { id: "requirements", label: "Requirements", icon: ClipboardList },
  { id: "hours", label: "Hour Logs", icon: Clock3 },
  { id: "completion", label: "Completion", icon: Award },
];

const inputClass =
  "w-full rounded-xl border border-[#E8E1EC] bg-white px-3.5 py-2.5 text-sm text-[#28212F] outline-none transition placeholder:text-[#A49BAA] focus:border-[#4A2865] focus:ring-2 focus:ring-[#4A2865]/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-[#62586A]";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#280047] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1C0035] disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-2.5 text-sm font-semibold text-[#4A2865] transition hover:bg-[#F7F5F9] disabled:opacity-50";

function getRows(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result)) return result;
  return [];
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function statusClass(status) {
  const value = String(status || "").toUpperCase();
  if (["APPROVED", "COMPLETED", "ACTIVE"].includes(value)) {
    return "bg-emerald-50 text-emerald-700";
  }
  if (["REJECTED", "CANCELLED"].includes(value)) {
    return "bg-red-50 text-red-700";
  }
  if (["PENDING", "PLANNED", "IN_PROGRESS", "ON_HOLD"].includes(value)) {
    return "bg-amber-50 text-amber-700";
  }
  return "bg-[#F0EBF3] text-[#62586A]";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${statusClass(
        status
      )}`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function Modal({ title, onClose, children, width = "max-w-2xl" }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#160922]/50 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[90vh] w-full ${width} overflow-y-auto rounded-2xl bg-white shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E1EC] bg-white px-5 py-4">
          <h2 className="text-lg font-bold text-[#280047]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#817887] hover:bg-[#F7F5F9] hover:text-[#280047]"
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EBF3] text-[#4A2865]">
        <FileCheck2 size={22} />
      </div>
      <p className="font-semibold text-[#34283D]">{title}</p>
      <p className="mt-1 text-sm text-[#817887]">{description}</p>
    </div>
  );
}

export default function PracticumPage() {
  const [activeTab, setActiveTab] = useState("placements");
  const [placements, setPlacements] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [staff, setStaff] = useState([]);
  const [hourLogs, setHourLogs] = useState([]);
  const [selectedPlacement, setSelectedPlacement] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [completionApprovals, setCompletionApprovals] = useState([]);
  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [reviewingLogId, setReviewingLogId] = useState(null);
  const [reviewStaffId, setReviewStaffId] = useState("");
  const [reviewComments, setReviewComments] = useState("");

  const [requirementForm, setRequirementForm] = useState({
    title: "",
    description: "",
    requiredHours: "120",
    programId: "",
    isRequired: true,
    isActive: true,
  });

  const [placementForm, setPlacementForm] = useState({
    placementName: "",
    organization: "",
    location: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    startDate: "",
    endDate: "",
    requiredHours: "120",
    studentId: "",
    programId: "",
    requirementId: "",
    internalSupervisorId: "",
    notes: "",
  });

  const [hourForm, setHourForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    hours: "",
    activity: "",
    notes: "",
  });

  const [completionComments, setCompletionComments] = useState("");

  const loadBaseData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [placementResult, requirementResult, studentResult, programResult, staffResult] =
        await Promise.all([
          apiRequest("/practicum/placements"),
          apiRequest("/practicum/requirements"),
          apiRequest("/students"),
          apiRequest("/programs"),
          apiRequest("/staff"),
        ]);

      setPlacements(getRows(placementResult));
      setRequirements(getRows(requirementResult));
      setStudents(getRows(studentResult));
      setPrograms(getRows(programResult));
      setStaff(getRows(staffResult));
    } catch (err) {
      setError(err.message || "Unable to load practicum data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPlacementHours = useCallback(async (placementId) => {
    if (!placementId) {
      setHourLogs([]);
      return;
    }
    try {
      const result = await apiRequest(`/practicum/placements/${placementId}/hours`);
      setHourLogs(getRows(result));
    } catch (err) {
      setHourLogs([]);
      setError(err.message || "Unable to load practicum hour logs.");
    }
  }, []);

  const loadEligibility = useCallback(async (placementId) => {
    if (!placementId) {
      setEligibility(null);
      return;
    }
    try {
      const result = await apiRequest(
        `/practicum/placements/${placementId}/completion-eligibility`
      );
      setEligibility(result.data || null);
    } catch (err) {
      setEligibility(null);
      setError(err.message || "Unable to check completion eligibility.");
    }
  }, []);

  const loadCompletionApprovals = useCallback(async () => {
    setApprovalsLoading(true);
    try {
      const result = await getPracticumCompletionApprovals();
      setCompletionApprovals(getRows(result));
    } catch (err) {
      setCompletionApprovals([]);
      setError(err.message || "Unable to load completion approvals.");
    } finally {
      setApprovalsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBaseData();
  }, [loadBaseData]);

  useEffect(() => {
    if (selectedPlacement?.id) {
      loadPlacementHours(selectedPlacement.id);
      loadEligibility(selectedPlacement.id);
    } else {
      setHourLogs([]);
      setEligibility(null);
    }
  }, [selectedPlacement, loadPlacementHours, loadEligibility]);

  useEffect(() => {
    if (activeTab === "completion") {
      loadCompletionApprovals();
    }
  }, [activeTab, loadCompletionApprovals]);

  const filteredPlacements = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return placements;
    return placements.filter((item) =>
      [
        item.placementName,
        item.organization,
        item.student?.firstName,
        item.student?.lastName,
        item.student?.studentNumber,
        item.program?.name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [placements, search]);

  const stats = useMemo(() => {
    const totalHours = placements.reduce(
      (sum, item) => sum + Number(item.completedHours || 0),
      0
    );
    return {
      placements: placements.length,
      active: placements.filter((item) =>
        ["IN_PROGRESS", "PLANNED"].includes(item.status)
      ).length,
      completed: placements.filter((item) => item.status === "COMPLETED").length,
      approvedHours: totalHours,
    };
  }, [placements]);

  const refreshAll = async () => {
    await loadBaseData();
    if (selectedPlacement?.id) {
      await loadPlacementHours(selectedPlacement.id);
      await loadEligibility(selectedPlacement.id);
    }
    if (activeTab === "completion") {
      await loadCompletionApprovals();
    }
  };

  const notifySuccess = (message) => {
    setSuccess(message);
    setError("");
    window.setTimeout(() => setSuccess(""), 3500);
  };

  const handleCreateRequirement = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/practicum/requirements", {
        method: "POST",
        body: JSON.stringify({
          ...requirementForm,
          requiredHours: Number(requirementForm.requiredHours),
          programId: requirementForm.programId
            ? Number(requirementForm.programId)
            : null,
        }),
      });
      setModal("");
      setRequirementForm({
        title: "",
        description: "",
        requiredHours: "120",
        programId: "",
        isRequired: true,
        isActive: true,
      });
      await refreshAll();
      notifySuccess("Practicum requirement created.");
    } catch (err) {
      setError(err.message || "Unable to create requirement.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePlacement = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...placementForm,
        requiredHours: Number(placementForm.requiredHours),
        studentId: Number(placementForm.studentId),
        programId: Number(placementForm.programId),
        requirementId: placementForm.requirementId
          ? Number(placementForm.requirementId)
          : null,
        internalSupervisorId: placementForm.internalSupervisorId
          ? Number(placementForm.internalSupervisorId)
          : null,
      };
      await apiRequest("/practicum/placements", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setModal("");
      setPlacementForm({
        placementName: "",
        organization: "",
        location: "",
        contactName: "",
        contactEmail: "",
        contactPhone: "",
        startDate: "",
        endDate: "",
        requiredHours: "120",
        studentId: "",
        programId: "",
        requirementId: "",
        internalSupervisorId: "",
        notes: "",
      });
      await refreshAll();
      notifySuccess("Practicum placement created.");
    } catch (err) {
      setError(err.message || "Unable to create placement.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateHourLog = async (event) => {
    event.preventDefault();
    if (!selectedPlacement?.id) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/practicum/placements/${selectedPlacement.id}/hours`, {
        method: "POST",
        body: JSON.stringify({
          ...hourForm,
          hours: Number(hourForm.hours),
        }),
      });
      setHourForm({
        date: new Date().toISOString().slice(0, 10),
        hours: "",
        activity: "",
        notes: "",
      });
      setModal("");
      await loadPlacementHours(selectedPlacement.id);
      await refreshAll();
      notifySuccess("Practicum hour log submitted for approval.");
    } catch (err) {
      setError(err.message || "Unable to submit hour log.");
    } finally {
      setSaving(false);
    }
  };

  const handleReviewHour = async (logId, status) => {
    if (!reviewStaffId) {
      setError("Select the staff member reviewing this hour log.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/practicum/hours/${logId}/review`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          reviewedById: Number(reviewStaffId),
        }),
      });
      setReviewingLogId(null);
      await loadPlacementHours(selectedPlacement?.id);
      await refreshAll();
      notifySuccess(`Practicum hours ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err.message || "Unable to review hour log.");
    } finally {
      setSaving(false);
    }
  };

  const handleCompletionRequest = async () => {
    if (!selectedPlacement?.id) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(
        `/practicum/placements/${selectedPlacement.id}/completion-request`,
        {
          method: "POST",
          body: JSON.stringify({ comments: completionComments }),
        }
      );
      setCompletionComments("");
      await refreshAll();
      notifySuccess("Completion request submitted for review.");
    } catch (err) {
      setError(err.message || "Unable to submit completion request.");
    } finally {
      setSaving(false);
    }
  };

  const handleCompletionReview = async (approvalId, status) => {
    if (!reviewStaffId) {
      setError("Select the staff member reviewing this completion request.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await reviewPracticumCompletion(approvalId, {
        status,
        approvedById: Number(reviewStaffId),
        comments: reviewComments,
      });
      setReviewComments("");
      await loadCompletionApprovals();
      await refreshAll();
      if (selectedPlacement?.id) {
        await loadEligibility(selectedPlacement.id);
      }
      notifySuccess(`Completion request ${status.toLowerCase()}.`);
    } catch (err) {
      setError(err.message || "Unable to review completion request.");
    } finally {
      setSaving(false);
    }
  };

  const selectPlacement = (placement) => {
    setSelectedPlacement(placement);
    setActiveTab("hours");
  };

  const currentPlacement = useMemo(
    () =>
      placements.find((item) => item.id === selectedPlacement?.id) ||
      selectedPlacement,
    [placements, selectedPlacement]
  );

  const selectedStaffOptions = staff.filter((person) => person.isActive !== false);

  return (
    <div className="min-h-screen bg-[#F7F5F9] px-4 py-6 text-[#28212F] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#BF1829]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FAB23D]" />
              Academic Operations
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#280047] sm:text-3xl">
              Practicum &amp; Completion
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#817887]">
              Manage industry placements, practicum requirements, submitted hours,
              staff reviews and student completion.
            </p>
          </div>
          <button type="button" onClick={refreshAll} className={secondaryButton}>
            <RefreshCw size={16} />
            Refresh data
          </button>
        </div>

        {(error || success) && (
          <div
            className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              error
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <span>{error || success}</span>
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
              }}
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total placements",
              value: stats.placements,
              icon: Building2,
              accent: "text-[#4A2865] bg-[#F0EBF3]",
            },
            {
              label: "Planned / in progress",
              value: stats.active,
              icon: Users,
              accent: "text-amber-700 bg-amber-50",
            },
            {
              label: "Completed placements",
              value: stats.completed,
              icon: ShieldCheck,
              accent: "text-emerald-700 bg-emerald-50",
            },
            {
              label: "Approved practicum hours",
              value: stats.approvedHours,
              icon: Clock3,
              accent: "text-[#BF1829] bg-red-50",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-[#E8E1EC] bg-white p-4 shadow-[0_3px_14px_rgba(40,0,71,0.035)]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#817887]">
                    {card.label}
                  </span>
                  <span className={`rounded-xl p-2 ${card.accent}`}>
                    <Icon size={17} />
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-[#280047]">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-[#E8E1EC] bg-white p-2 shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#280047] text-white shadow-sm"
                    : "text-[#62586A] hover:bg-[#F7F5F9] hover:text-[#280047]"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "placements" && (
          <section className="overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E8E1EC] p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-[#280047]">Student placements</h2>
                <p className="mt-1 text-xs text-[#817887]">
                  Assign students to organizations and internal supervisors.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A49BAA]"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search placements..."
                    className={`${inputClass} pl-9 sm:w-60`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setModal("placement")}
                  className={primaryButton}
                >
                  <Plus size={16} />
                  New placement
                </button>
              </div>
            </div>
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#817887]">
                <Loader2 className="animate-spin" size={18} />
                Loading placements...
              </div>
            ) : filteredPlacements.length === 0 ? (
              <EmptyState
                title="No practicum placements found"
                description="Create a placement to get started."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead className="bg-[#FAF8FB] text-[11px] uppercase tracking-wider text-[#817887]">
                    <tr>
                      <th className="px-5 py-3 font-bold">Student</th>
                      <th className="px-5 py-3 font-bold">Placement / organization</th>
                      <th className="px-5 py-3 font-bold">Program</th>
                      <th className="px-5 py-3 font-bold">Duration</th>
                      <th className="px-5 py-3 font-bold">Hours</th>
                      <th className="px-5 py-3 font-bold">Status</th>
                      <th className="px-5 py-3 text-right font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBF3]">
                    {filteredPlacements.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FCFAFD]">
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-[#34283D]">
                            {item.student?.firstName} {item.student?.lastName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#817887]">
                            {item.student?.studentNumber || "—"}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-[#34283D]">
                            {item.placementName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#817887]">
                            {item.organization}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-sm text-[#62586A]">
                          {item.program?.code || item.program?.name || "—"}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#62586A]">
                          {formatDate(item.startDate)} – {formatDate(item.endDate)}
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-[#34283D]">
                            {Number(item.completedHours || 0)} / {Number(item.requiredHours || 0)}
                          </p>
                          <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-[#F0EBF3]">
                            <div
                              className="h-full rounded-full bg-[#4A2865]"
                              style={{
                                width: `${Math.min(
                                  100,
                                  (Number(item.completedHours || 0) /
                                    Math.max(1, Number(item.requiredHours || 0))) *
                                    100
                                )}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => selectPlacement(item)}
                            className="rounded-lg border border-[#E8E1EC] px-3 py-2 text-xs font-bold text-[#4A2865] hover:bg-[#F7F5F9]"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === "requirements" && (
          <section className="overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E8E1EC] p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-[#280047]">Practicum requirements</h2>
                <p className="mt-1 text-xs text-[#817887]">
                  Define required hours and program-specific practicum conditions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal("requirement")}
                className={primaryButton}
              >
                <Plus size={16} />
                Add requirement
              </button>
            </div>
            {requirements.length === 0 ? (
              <EmptyState
                title="No practicum requirements"
                description="Add a requirement to define the practicum hours students must complete."
              />
            ) : (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {requirements.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E8E1EC] p-5 transition hover:border-[#CDBDD8]"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <span className="rounded-xl bg-[#F0EBF3] p-2.5 text-[#4A2865]">
                        <ClipboardList size={19} />
                      </span>
                      <StatusBadge status={item.isActive ? "ACTIVE" : "INACTIVE"} />
                    </div>
                    <h3 className="font-bold text-[#34283D]">{item.title}</h3>
                    <p className="mt-1 min-h-10 text-sm text-[#817887]">
                      {item.description || "No description provided."}
                    </p>
                    <div className="mt-4 flex items-end justify-between border-t border-[#F0EBF3] pt-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#817887]">
                          Required hours
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-[#280047]">
                          {item.requiredHours}
                        </p>
                      </div>
                      <p className="text-xs text-[#817887]">
                        {item.program?.code || item.program?.name || "All programs"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "hours" && (
          <section className="overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E8E1EC] p-5 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-bold text-[#280047]">Practicum hour logs</h2>
                <p className="mt-1 text-xs text-[#817887]">
                  Review submitted hours. Only approved hours count toward completion.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <select
                    value={selectedPlacement?.id || ""}
                    onChange={(event) => {
                      const found = placements.find(
                        (item) => item.id === Number(event.target.value)
                      );
                      setSelectedPlacement(found || null);
                    }}
                    className={`${inputClass} min-w-64 appearance-none pr-9`}
                  >
                    <option value="">Select a placement</option>
                    {placements.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.student?.firstName} {item.student?.lastName} — {item.placementName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#817887]"
                  />
                </div>
                <button
                  type="button"
                  disabled={!selectedPlacement}
                  onClick={() => setModal("hour")}
                  className={primaryButton}
                >
                  <Plus size={16} />
                  Add hours
                </button>
              </div>
            </div>
            {!selectedPlacement ? (
              <EmptyState
                title="Select a practicum placement"
                description="Choose a placement above to view and review its hour logs."
              />
            ) : hourLogs.length === 0 ? (
              <EmptyState
                title="No hour logs yet"
                description="Submit the student's first practicum hour record."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#FAF8FB] text-[11px] uppercase tracking-wider text-[#817887]">
                    <tr>
                      <th className="px-5 py-3 font-bold">Date</th>
                      <th className="px-5 py-3 font-bold">Activity</th>
                      <th className="px-5 py-3 font-bold">Hours</th>
                      <th className="px-5 py-3 font-bold">Reviewed by</th>
                      <th className="px-5 py-3 font-bold">Status</th>
                      <th className="px-5 py-3 text-right font-bold">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EBF3]">
                    {hourLogs.map((log) => (
                      <tr key={log.id} className="align-top hover:bg-[#FCFAFD]">
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-[#62586A]">
                          {formatDate(log.date)}
                        </td>
                        <td className="max-w-sm px-5 py-4">
                          <p className="text-sm font-semibold text-[#34283D]">
                            {log.activity}
                          </p>
                          {log.notes && (
                            <p className="mt-1 text-xs text-[#817887]">{log.notes}</p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-sm font-bold text-[#280047]">
                          {Number(log.hours)}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#62586A]">
                          {log.reviewedBy?.name || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={log.approvalStatus} />
                        </td>
                        <td className="px-5 py-4 text-right">
                          {log.approvalStatus === "PENDING" ? (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewingLogId(
                                  reviewingLogId === log.id ? null : log.id
                                );
                                setReviewComments("");
                              }}
                              className="rounded-lg border border-[#E8E1EC] px-3 py-2 text-xs font-bold text-[#4A2865] hover:bg-[#F7F5F9]"
                            >
                              Review
                            </button>
                          ) : (
                            <span className="text-xs text-[#A49BAA]">Reviewed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reviewingLogId && (
                  <div className="border-t border-[#E8E1EC] bg-[#FAF8FB] p-5">
                    <h3 className="mb-3 text-sm font-bold text-[#280047]">
                      Review hour log #{reviewingLogId}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                      <select
                        value={reviewStaffId}
                        onChange={(event) => setReviewStaffId(event.target.value)}
                        className={inputClass}
                      >
                        <option value="">Select reviewing staff</option>
                        {selectedStaffOptions.map((person) => (
                          <option key={person.id} value={person.id}>
                            {person.name} {person.staffCode ? `(${person.staffCode})` : ""}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReviewHour(reviewingLogId, "REJECTED")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={16} />
                        Reject
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleReviewHour(reviewingLogId, "APPROVED")}
                        className={primaryButton}
                      >
                        <Check size={16} />
                        Approve
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-[#817887]">
                      The selected staff member will be recorded as the reviewer.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {activeTab === "completion" && (
          <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
              <h2 className="font-bold text-[#280047]">Completion eligibility</h2>
              <p className="mt-1 text-xs text-[#817887]">
                Select a placement to check approved hours and request final completion.
              </p>
              <div className="mt-4">
                <label className={labelClass}>Practicum placement</label>
                <select
                  value={selectedPlacement?.id || ""}
                  onChange={(event) => {
                    const found = placements.find(
                      (item) => item.id === Number(event.target.value)
                    );
                    setSelectedPlacement(found || null);
                  }}
                  className={inputClass}
                >
                  <option value="">Select a placement</option>
                  {placements.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.student?.firstName} {item.student?.lastName} — {item.placementName}
                    </option>
                  ))}
                </select>
              </div>

              {selectedPlacement && eligibility && (
                <div className="mt-5 rounded-2xl bg-[#F7F5F9] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#34283D]">
                        {eligibility.student?.firstName} {eligibility.student?.lastName}
                      </p>
                      <p className="mt-1 text-xs text-[#817887]">
                        {eligibility.placementName} · {eligibility.program?.code}
                      </p>
                    </div>
                    <StatusBadge
                      status={eligibility.eligible ? "ELIGIBLE" : "NOT_ELIGIBLE"}
                    />
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-[11px] text-[#817887]">Required</p>
                      <p className="mt-1 text-xl font-extrabold text-[#280047]">
                        {eligibility.requiredHours}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#817887]">Approved</p>
                      <p className="mt-1 text-xl font-extrabold text-emerald-700">
                        {eligibility.completedHours}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#817887]">Remaining</p>
                      <p className="mt-1 text-xl font-extrabold text-[#BF1829]">
                        {eligibility.remainingHours}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8E1EC]">
                    <div
                      className="h-full rounded-full bg-[#4A2865] transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          (Number(eligibility.completedHours) /
                            Math.max(1, Number(eligibility.requiredHours))) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-[#62586A]">{eligibility.message}</p>
                  <textarea
                    value={completionComments}
                    onChange={(event) => setCompletionComments(event.target.value)}
                    rows={3}
                    placeholder="Completion request comments (optional)"
                    className={`${inputClass} mt-4 resize-none`}
                  />
                  <button
                    type="button"
                    disabled={!eligibility.eligible || saving}
                    onClick={handleCompletionRequest}
                    className={`${primaryButton} mt-3 w-full`}
                  >
                    <FileCheck2 size={16} />
                    Submit completion request
                  </button>
                  {!eligibility.eligible && (
                    <p className="mt-2 text-center text-xs text-[#817887]">
                      This action becomes available after all required hours are approved.
                    </p>
                  )}
                </div>
              )}

              {selectedPlacement && !eligibility && (
                <p className="mt-5 text-sm text-[#817887]">
                  Eligibility information is not available. Refresh or select the placement again.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-[0_3px_14px_rgba(40,0,71,0.035)]">
              <div className="flex items-center gap-2">
                <Award className="text-[#BF1829]" size={20} />
                <h2 className="font-bold text-[#280047]">Completion approval</h2>
              </div>
              <p className="mt-1 text-xs text-[#817887]">
                Completion requests are reviewed through the practicum approval workflow.
              </p>
              <div className="mt-4">
                <label className={labelClass}>Reviewing staff member</label>
                <select
                  value={reviewStaffId}
                  onChange={(event) => setReviewStaffId(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select staff</option>
                  {selectedStaffOptions.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name}{person.staffCode ? ` (${person.staffCode})` : ""}
                    </option>
                  ))}
                </select>
                <label className={`${labelClass} mt-4`}>Review comments</label>
                <textarea
                  value={reviewComments}
                  onChange={(event) => setReviewComments(event.target.value)}
                  rows={3}
                  placeholder="Enter approval or rejection comments"
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="mt-5 border-t border-[#E8E1EC] pt-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#34283D]">Submitted requests</h3>
                    <p className="mt-0.5 text-xs text-[#817887]">
                      Review completion requests after the required hours have been approved.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadCompletionApprovals}
                    disabled={approvalsLoading}
                    className="rounded-lg border border-[#E8E1EC] p-2 text-[#4A2865] hover:bg-[#F7F5F9] disabled:opacity-50"
                    aria-label="Refresh completion approvals"
                  >
                    <RefreshCw size={15} className={approvalsLoading ? "animate-spin" : ""} />
                  </button>
                </div>

                {approvalsLoading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#817887]">
                    <Loader2 size={17} className="animate-spin" />
                    Loading completion requests...
                  </div>
                ) : completionApprovals.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#D8CCDF] bg-[#FAF8FB] p-6 text-center">
                    <FileCheck2 size={22} className="mx-auto mb-2 text-[#817887]" />
                    <p className="text-sm font-semibold text-[#34283D]">No completion requests yet</p>
                    <p className="mt-1 text-xs text-[#817887]">
                      Eligible placements will appear here after a completion request is submitted.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {completionApprovals.map((approval) => {
                      const practicum = approval.practicum || {};
                      const student = practicum.student || {};
                      const program = practicum.program || {};
                      const pending = approval.status === "PENDING";
                      return (
                        <div key={approval.id} className="rounded-xl border border-[#E8E1EC] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-[#34283D]">
                                {student.firstName || "Student"} {student.lastName || ""}
                              </p>
                              <p className="mt-0.5 text-xs text-[#817887]">
                                {student.studentNumber || ""}{student.studentNumber ? " · " : ""}
                                {program.code || program.name || "Program not specified"}
                              </p>
                            </div>
                            <StatusBadge status={approval.status} />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-[#4A2865]">
                            {practicum.placementName || `Practicum placement #${practicum.id || approval.practicumId}`}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#817887]">
                            <span>Submitted: {formatDate(approval.createdAt)}</span>
                            {approval.approvedBy?.name && <span>Reviewed by: {approval.approvedBy.name}</span>}
                            {approval.approvedAt && <span>Reviewed: {formatDate(approval.approvedAt)}</span>}
                          </div>
                          {approval.comments && (
                            <p className="mt-2 rounded-lg bg-[#FAF8FB] p-3 text-xs leading-5 text-[#62586A]">
                              {approval.comments}
                            </p>
                          )}
                          {pending && (
                            <div className="mt-3 flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                disabled={saving || !reviewStaffId}
                                onClick={() => handleCompletionReview(approval.id, "REJECTED")}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <X size={14} /> Reject
                              </button>
                              <button
                                type="button"
                                disabled={saving || !reviewStaffId}
                                onClick={() => handleCompletionReview(approval.id, "APPROVED")}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#280047] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1C0035] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                                Approve
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {modal === "requirement" && (
          <Modal title="Add practicum requirement" onClose={() => setModal("")}>
            <form onSubmit={handleCreateRequirement} className="space-y-4">
              <Field label="Requirement title">
                <input
                  required
                  value={requirementForm.title}
                  onChange={(event) =>
                    setRequirementForm({ ...requirementForm, title: event.target.value })
                  }
                  className={inputClass}
                  placeholder="e.g. Industry Practicum"
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={requirementForm.description}
                  onChange={(event) =>
                    setRequirementForm({
                      ...requirementForm,
                      description: event.target.value,
                    })
                  }
                  rows={3}
                  className={`${inputClass} resize-none`}
                  placeholder="Describe the practicum requirement..."
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Required hours">
                  <input
                    required
                    min="1"
                    type="number"
                    value={requirementForm.requiredHours}
                    onChange={(event) =>
                      setRequirementForm({
                        ...requirementForm,
                        requiredHours: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Program (optional)">
                  <select
                    value={requirementForm.programId}
                    onChange={(event) =>
                      setRequirementForm({
                        ...requirementForm,
                        programId: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="">All programs</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.code} — {program.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#62586A]">
                <input
                  type="checkbox"
                  checked={requirementForm.isRequired}
                  onChange={(event) =>
                    setRequirementForm({
                      ...requirementForm,
                      isRequired: event.target.checked,
                    })
                  }
                  className="accent-[#280047]"
                />
                Mandatory requirement
              </label>
              <div className="flex justify-end gap-2 border-t border-[#E8E1EC] pt-4">
                <button type="button" onClick={() => setModal("")} className={secondaryButton}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={primaryButton}>
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  Save requirement
                </button>
              </div>
            </form>
          </Modal>
        )}

        {modal === "placement" && (
          <Modal
            title="Create practicum placement"
            onClose={() => setModal("")}
            width="max-w-3xl"
          >
            <form onSubmit={handleCreatePlacement} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Placement name">
                  <input
                    required
                    value={placementForm.placementName}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        placementName: event.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="e.g. Industry Training"
                  />
                </Field>
                <Field label="Organization">
                  <input
                    required
                    value={placementForm.organization}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        organization: event.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Organization name"
                  />
                </Field>
                <Field label="Location">
                  <input
                    value={placementForm.location}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, location: event.target.value })
                    }
                    className={inputClass}
                    placeholder="City, Province"
                  />
                </Field>
                <Field label="Student">
                  <select
                    required
                    value={placementForm.studentId}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, studentId: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">Select student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.studentNumber} — {student.firstName} {student.lastName}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Program">
                  <select
                    required
                    value={placementForm.programId}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, programId: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">Select program</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.code} — {program.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Practicum requirement">
                  <select
                    value={placementForm.requirementId}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        requirementId: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="">Select requirement (optional)</option>
                    {requirements.map((requirement) => (
                      <option key={requirement.id} value={requirement.id}>
                        {requirement.title} ({requirement.requiredHours} hours)
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Internal supervisor">
                  <select
                    value={placementForm.internalSupervisorId}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        internalSupervisorId: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="">Select supervisor (optional)</option>
                    {staff.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name} {person.staffCode ? `(${person.staffCode})` : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Required hours">
                  <input
                    required
                    min="1"
                    type="number"
                    value={placementForm.requiredHours}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        requiredHours: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Start date">
                  <input
                    required
                    type="date"
                    value={placementForm.startDate}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, startDate: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="End date">
                  <input
                    required
                    type="date"
                    value={placementForm.endDate}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, endDate: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Contact person">
                  <input
                    value={placementForm.contactName}
                    onChange={(event) =>
                      setPlacementForm({ ...placementForm, contactName: event.target.value })
                    }
                    className={inputClass}
                    placeholder="Contact name"
                  />
                </Field>
                <Field label="Contact email">
                  <input
                    type="email"
                    value={placementForm.contactEmail}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        contactEmail: event.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="contact@organization.com"
                  />
                </Field>
                <Field label="Contact phone">
                  <input
                    value={placementForm.contactPhone}
                    onChange={(event) =>
                      setPlacementForm({
                        ...placementForm,
                        contactPhone: event.target.value,
                      })
                    }
                    className={inputClass}
                    placeholder="Phone number"
                  />
                </Field>
              </div>
              <Field label="Notes">
                <textarea
                  rows={2}
                  value={placementForm.notes}
                  onChange={(event) =>
                    setPlacementForm({ ...placementForm, notes: event.target.value })
                  }
                  className={`${inputClass} resize-none`}
                  placeholder="Additional placement notes"
                />
              </Field>
              <div className="flex justify-end gap-2 border-t border-[#E8E1EC] pt-4">
                <button type="button" onClick={() => setModal("")} className={secondaryButton}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={primaryButton}>
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  Create placement
                </button>
              </div>
            </form>
          </Modal>
        )}

        {modal === "hour" && selectedPlacement && (
          <Modal title="Submit practicum hours" onClose={() => setModal("")}>
            <form onSubmit={handleCreateHourLog} className="space-y-4">
              <div className="rounded-xl bg-[#F7F5F9] p-3 text-sm">
                <p className="font-semibold text-[#34283D]">
                  {selectedPlacement.student?.firstName}{" "}
                  {selectedPlacement.student?.lastName}
                </p>
                <p className="mt-0.5 text-xs text-[#817887]">
                  {selectedPlacement.placementName}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Activity date">
                  <input
                    required
                    type="date"
                    value={hourForm.date}
                    onChange={(event) =>
                      setHourForm({ ...hourForm, date: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Hours completed">
                  <input
                    required
                    min="0.25"
                    max="24"
                    step="0.25"
                    type="number"
                    value={hourForm.hours}
                    onChange={(event) =>
                      setHourForm({ ...hourForm, hours: event.target.value })
                    }
                    className={inputClass}
                    placeholder="e.g. 6"
                  />
                </Field>
              </div>
              <Field label="Activity">
                <input
                  required
                  value={hourForm.activity}
                  onChange={(event) =>
                    setHourForm({ ...hourForm, activity: event.target.value })
                  }
                  className={inputClass}
                  placeholder="Describe the work completed"
                />
              </Field>
              <Field label="Notes">
                <textarea
                  rows={3}
                  value={hourForm.notes}
                  onChange={(event) =>
                    setHourForm({ ...hourForm, notes: event.target.value })
                  }
                  className={`${inputClass} resize-none`}
                  placeholder="Additional notes (optional)"
                />
              </Field>
              <div className="flex justify-end gap-2 border-t border-[#E8E1EC] pt-4">
                <button type="button" onClick={() => setModal("")} className={secondaryButton}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={primaryButton}>
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  Submit for approval
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
