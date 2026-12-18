
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  CalendarDays,
  Mail,
  GraduationCap,
  Hash,
  X,
  Eye,
  RefreshCw,
  Plus,
  FileText,
  Upload,
  Download,
  Trash2,
  Send,
  AlertCircle,
  Phone,
  MapPin,
  History,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

const STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "WAITLISTED",
];

const DOCUMENT_TYPES = [
  "IDENTIFICATION",
  "ACADEMIC_TRANSCRIPT",
  "CERTIFICATE",
  "RESUME",
  "OTHER",
];

const statusStyles = {
  PENDING: "bg-[#F1EAF7] text-[#68428A]",
  UNDER_REVIEW: "bg-[#FBF2DF] text-[#A87925]",
  APPROVED: "bg-[#EDF5EF] text-[#527A5B]",
  REJECTED: "bg-[#FBECEE] text-[#B02D30]",
  WAITLISTED: "bg-[#F3EFF8] text-[#68428A]",
};

const offerStyles = {
  NOT_ISSUED: "bg-gray-100 text-gray-600",
  PENDING: "bg-[#FBF2DF] text-[#A87925]",
  ACCEPTED: "bg-[#EDF5EF] text-[#527A5B]",
  DECLINED: "bg-[#FBECEE] text-[#B02D30]",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-CA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatStatus = (status) =>
  status
    ? status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    : "Unknown";

const formatDocumentType = (type) =>
  type
    ? type.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    : "Other";

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function OfferBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
        offerStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {formatStatus(status || "NOT_ISSUED")}
    </span>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#817887]">
        <Icon size={14} />
        {label}
      </p>
      <p className="break-words text-sm font-semibold text-[#28212F]">
        {value || "—"}
      </p>
    </div>
  );
}

export default function AdmissionsPage() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    applicantName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    country: "Canada",
    highestEducation: "",
    previousInstitution: "",
    graduationYear: "",
    programId: "",
    intakeName: "",
  });

  const [statusNote, setStatusNote] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const [documentType, setDocumentType] = useState("OTHER");
  const [documentFile, setDocumentFile] = useState(null);

  const [offerExpiry, setOfferExpiry] = useState("");
  const [offerNotes, setOfferNotes] = useState("");

  const openCreateModal = async () => {
    setShowCreateModal(true);
    setNotice("");
    setProgramsLoading(true);

    try {
      const result = await apiRequest("/programs");
      const rows = Array.isArray(result.data)
        ? result.data
        : result.data?.programs || result.programs || [];
      setPrograms(rows);
    } catch (err) {
      setNotice(`Unable to load programs: ${err.message}`);
      setPrograms([]);
    } finally {
      setProgramsLoading(false);
    }
  };

  const updateCreateField = (event) => {
    const { name, value } = event.target;
    setCreateForm((current) => ({ ...current, [name]: value }));
  };

  const createAdmission = async (event) => {
    event.preventDefault();

    if (!createForm.applicantName.trim() || !createForm.email.trim()) {
      setNotice("Applicant name and email address are required.");
      return;
    }

    try {
      setCreateLoading(true);
      setNotice("");

      const payload = {
        ...createForm,
        applicantName: createForm.applicantName.trim(),
        email: createForm.email.trim(),
        phone: createForm.phone.trim() || null,
        dateOfBirth: createForm.dateOfBirth || null,
        gender: createForm.gender || null,
        address: createForm.address.trim() || null,
        city: createForm.city.trim() || null,
        province: createForm.province.trim() || null,
        postalCode: createForm.postalCode.trim() || null,
        country: createForm.country.trim() || null,
        highestEducation: createForm.highestEducation.trim() || null,
        previousInstitution: createForm.previousInstitution.trim() || null,
        graduationYear: createForm.graduationYear
          ? Number(createForm.graduationYear)
          : null,
        programId: createForm.programId ? Number(createForm.programId) : null,
        intakeName: createForm.intakeName.trim() || null,
      };

      const result = await apiRequest("/admissions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setShowCreateModal(false);
      setCreateForm({
        applicantName: "",
        email: "",
        phone: "",
        dateOfBirth: "",
        gender: "",
        address: "",
        city: "",
        province: "",
        postalCode: "",
        country: "Canada",
        highestEducation: "",
        previousInstitution: "",
        graduationYear: "",
        programId: "",
        intakeName: "",
      });
      setPage(1);
      await loadAdmissions();
      setNotice(result.message || "Applicant added successfully.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const loadAdmissions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const result = await apiRequest(`/admissions?${params.toString()}`);

      setApplications(result.data || []);
      setPagination(
        result.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAdmissions();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadAdmissions]);

  const loadAdmissionDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setError("");

      const result = await apiRequest(`/admissions/${id}`);

      setSelectedApplication(result.data);
      setNewStatus(result.data.status);
      setStatusNote("");
      setOfferNotes(result.data.offerNotes || "");
      setOfferExpiry(
        result.data.offerExpiresAt
          ? new Date(result.data.offerExpiresAt).toISOString().slice(0, 10)
          : ""
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const refreshSelectedApplication = async () => {
    if (!selectedApplication) return;

    await loadAdmissionDetails(selectedApplication.id);
    await loadAdmissions();
  };

  const updateStatus = async () => {
    if (!selectedApplication || !newStatus) return;

    try {
      setActionLoading(true);
      setNotice("");

      const result = await apiRequest(
        `/admissions/${selectedApplication.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: newStatus,
            note: statusNote,
          }),
        }
      );

      setNotice(result.message || "Application status updated.");
      setStatusNote("");

      await refreshSelectedApplication();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const issueOffer = async () => {
    if (!selectedApplication) return;

    try {
      setActionLoading(true);
      setNotice("");

      const result = await apiRequest(
        `/admissions/${selectedApplication.id}/offer`,
        {
          method: "PATCH",
          body: JSON.stringify({
            expiresAt: offerExpiry
              ? new Date(`${offerExpiry}T23:59:59`).toISOString()
              : null,
            notes: offerNotes,
          }),
        }
      );

      setNotice(result.message || "Admission offer issued.");
      await refreshSelectedApplication();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const uploadDocument = async (event) => {
    event.preventDefault();

    if (!selectedApplication || !documentFile) {
      setNotice("Please select a document.");
      return;
    }

    try {
      setActionLoading(true);
      setNotice("");

      const formData = new FormData();
      formData.append("document", documentFile);
      formData.append("documentType", documentType);

      const result = await apiRequest(
        `/admissions/${selectedApplication.id}/documents`,
        {
          method: "POST",
          body: formData,
        }
      );

      setNotice(result.message || "Document uploaded successfully.");
      setDocumentFile(null);
      event.target.reset();

      await refreshSelectedApplication();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const downloadDocument = async (document) => {
    try {
      const response = await fetch(
        `${API_URL}/admissions/${selectedApplication.id}/documents/${document.id}/download`
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || "Unable to download document.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = documentCreateLink(url, document.originalName);

      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err.message);
    }
  };

  const deleteDocument = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setActionLoading(true);

      const result = await apiRequest(
        `/admissions/${selectedApplication.id}/documents/${documentId}`,
        { method: "DELETE" }
      );

      setNotice(result.message || "Document deleted.");
      await refreshSelectedApplication();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const statistics = useMemo(() => {
    return [
      {
        title: "Total Applications",
        value: pagination.total,
        icon: ClipboardList,
        color: "purple",
      },
      {
        title: "Under Review",
        value: applications.filter((item) => item.status === "UNDER_REVIEW")
          .length,
        icon: Clock3,
        color: "gold",
      },
      {
        title: "Approved",
        value: applications.filter((item) => item.status === "APPROVED")
          .length,
        icon: CheckCircle2,
        color: "sage",
      },
      {
        title: "Rejected",
        value: applications.filter((item) => item.status === "REJECTED")
          .length,
        icon: XCircle,
        color: "red",
      },
    ];
  }, [applications, pagination.total]);

  const iconStyles = {
    purple: "bg-[#F1EAF7] text-[#280047]",
    gold: "bg-[#FBF2DF] text-[#A87925]",
    sage: "bg-[#EDF5EF] text-[#527A5B]",
    red: "bg-[#FBECEE] text-[#BF1829]",
  };

  return (
    <div className="w-full px-4 py-6 sm:px-6 lg:px-8">
      <div className="space-y-7">
        {/* Page heading */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#BF1829]">
              <Users size={16} />
              Student Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#28212F]">
              Admissions
            </h1>

            <p className="mt-2 text-sm text-[#817887]">
              Manage applications, review submissions and admission decisions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3B1760]"
            >
              <Plus size={16} />
              Add Applicant
            </button>
            <button
              type="button"
              onClick={loadAdmissions}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-2.5 text-sm font-semibold text-[#280047] shadow-sm transition hover:bg-[#F7F5F9] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </section>

        {/* Notice */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Unable to load admissions</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {notice && !selectedApplication && !showCreateModal && (
          <div className="rounded-xl border border-[#E8E1EC] bg-white p-3 text-sm text-[#51465A]">
            {notice}
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E8E1EC] bg-white p-5 shadow-[0_3px_15px_rgba(40,0,71,0.025)]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#817887]">
                    {item.title}
                  </p>

                  <div className={`rounded-xl p-3 ${iconStyles[item.color]}`}>
                    <Icon size={20} />
                  </div>
                </div>

                <h2 className="mt-5 text-3xl font-bold text-[#28212F]">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Applications table */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E1EC] bg-white shadow-[0_3px_15px_rgba(40,0,71,0.025)]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8E1EC] p-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-base font-bold text-[#28212F]">
                All Applications
              </h2>
              <p className="mt-1 text-xs text-[#817887]">
                {pagination.total} applications found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] px-3 sm:w-64">
                <Search size={16} className="shrink-0 text-[#817887]" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search applications..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[#AAA3AC]"
                />
              </div>

              <div className="flex h-10 items-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-3">
                <Filter size={15} className="text-[#817887]" />
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  className="bg-transparent text-sm text-[#28212F] outline-none"
                >
                  <option value="ALL">All Status</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#FAF8FB]">
                <tr className="text-xs uppercase tracking-wider text-[#817887]">
                  <th className="px-6 py-4 font-bold">Applicant</th>
                  <th className="px-6 py-4 font-bold">Application ID</th>
                  <th className="px-6 py-4 font-bold">Program</th>
                  <th className="px-6 py-4 font-bold">Submitted Date</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Offer</th>
                  <th className="px-6 py-4 text-center font-bold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0ECF2]">
                {applications.map((application) => (
                  <tr
                    key={application.id}
                    className="transition hover:bg-[#FCFAFD]"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-[#28212F]">
                        {application.applicantName}
                      </p>
                      <p className="mt-1 text-xs text-[#817887]">
                        {application.email}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-xs font-bold text-[#716B76]">
                      {application.applicationNumber}
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm text-[#716B76]">
                        {application.program?.name || "—"}
                      </p>
                      <p className="mt-1 text-xs text-[#817887]">
                        {application.program?.department?.name || ""}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="flex items-center gap-2 text-xs text-[#716B76]">
                        <CalendarDays size={14} />
                        {formatDate(application.appliedAt)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={application.status} />
                    </td>

                    <td className="px-6 py-4">
                      <OfferBadge status={application.offerResponse} />
                    </td>

                    <td className="px-6 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => loadAdmissionDetails(application.id)}
                        aria-label={`View ${application.applicantName} application`}
                        title="View application details"
                        className="inline-flex cursor-pointer rounded-lg p-2 text-[#817887] transition hover:bg-[#F1EAF7] hover:text-[#280047]"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && applications.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-[#817887]"
                    >
                      No applications found. Try another search or status.
                    </td>
                  </tr>
                )}

                {loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Loader2
                        size={24}
                        className="mx-auto animate-spin text-[#280047]"
                      />
                      <p className="mt-3 text-sm text-[#817887]">
                        Loading applications...
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E1EC] px-5 py-4 sm:px-6">
            <p className="text-xs text-[#817887]">
              Page {pagination.page || 1} of {pagination.totalPages || 1}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-[#E8E1EC] p-2 text-[#280047] transition hover:bg-[#F7F5F9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                disabled={
                  page >= (pagination.totalPages || 1) || loading
                }
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages || 1, current + 1)
                  )
                }
                className="rounded-lg border border-[#E8E1EC] p-2 text-[#280047] transition hover:bg-[#F7F5F9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Add applicant modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-[210] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => {
            if (!createLoading) setShowCreateModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-applicant-title"
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E1EC] bg-white px-5 py-5 sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#BF1829]">
                  Admissions
                </p>
                <h2 id="create-applicant-title" className="mt-1 text-xl font-bold text-[#28212F]">
                  Add New Applicant
                </h2>
                <p className="mt-1 text-xs text-[#817887]">
                  Enter applicant details to create a new admission application.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={createLoading}
                aria-label="Close add applicant form"
                className="rounded-lg p-2 text-[#817887] transition hover:bg-[#F1EAF7] hover:text-[#280047]"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={createAdmission} className="space-y-6 p-5 sm:p-7">
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#280047]">Personal Information</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Full name *</label>
                    <input name="applicantName" required value={createForm.applicantName} onChange={updateCreateField} placeholder="Enter full name" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Email address *</label>
                    <input name="email" type="email" required value={createForm.email} onChange={updateCreateField} placeholder="name@example.com" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Phone number</label>
                    <input name="phone" value={createForm.phone} onChange={updateCreateField} placeholder="Enter phone number" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Date of birth</label>
                    <input name="dateOfBirth" type="date" value={createForm.dateOfBirth} onChange={updateCreateField} className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Gender</label>
                    <select name="gender" value={createForm.gender} onChange={updateCreateField} className="h-11 w-full rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none focus:border-[#280047]">
                      <option value="">Select gender</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
              </section>

              <div className="border-t border-[#E8E1EC]" />

              <section>
                <h3 className="mb-3 text-sm font-bold text-[#280047]">Address Information</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Street address</label>
                    <input name="address" value={createForm.address} onChange={updateCreateField} placeholder="Street address" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  {[
                    ["city", "City"],
                    ["province", "Province / State"],
                    ["postalCode", "Postal code"],
                    ["country", "Country"],
                  ].map(([name, label]) => (
                    <div key={name}>
                      <label className="mb-1.5 block text-xs font-semibold text-[#817887]">{label}</label>
                      <input name={name} value={createForm[name]} onChange={updateCreateField} placeholder={label} className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                    </div>
                  ))}
                </div>
              </section>

              <div className="border-t border-[#E8E1EC]" />

              <section>
                <h3 className="mb-3 text-sm font-bold text-[#280047]">Education & Program</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Highest education</label>
                    <input name="highestEducation" value={createForm.highestEducation} onChange={updateCreateField} placeholder="e.g. High School Diploma" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Previous institution</label>
                    <input name="previousInstitution" value={createForm.previousInstitution} onChange={updateCreateField} placeholder="Institution name" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Graduation year</label>
                    <input name="graduationYear" type="number" min="1900" max="2100" value={createForm.graduationYear} onChange={updateCreateField} placeholder="YYYY" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Program</label>
                    <select name="programId" value={createForm.programId} onChange={updateCreateField} disabled={programsLoading} className="h-11 w-full rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none focus:border-[#280047] disabled:opacity-60">
                      <option value="">{programsLoading ? "Loading programs..." : "Select program"}</option>
                      {programs.map((program) => (
                        <option key={program.id} value={program.id}>
                          {program.name}{program.code ? ` (${program.code})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#817887]">Intake</label>
                    <input name="intakeName" value={createForm.intakeName} onChange={updateCreateField} placeholder="e.g. Fall 2027" className="h-11 w-full rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]" />
                  </div>
                </div>
                {!programsLoading && programs.length === 0 && (
                  <p className="mt-2 text-xs text-[#A87925]">No programs were returned. You can still save the application without selecting a program.</p>
                )}
              </section>

              {notice && (
                <div className="rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] p-3 text-sm text-[#51465A]">
                  {notice}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#E8E1EC] pt-5">
                <button type="button" onClick={() => setShowCreateModal(false)} disabled={createLoading} className="rounded-xl border border-[#E8E1EC] px-5 py-2.5 text-sm font-semibold text-[#51465A] hover:bg-[#F7F5F9] disabled:opacity-50">
                  Cancel
                </button>
                <button type="submit" disabled={createLoading} className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B1760] disabled:opacity-50">
                  {createLoading && <Loader2 size={16} className="animate-spin" />}
                  {createLoading ? "Saving..." : "Create Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Application details modal */}
      {(selectedApplication || detailsLoading) && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => {
            if (!actionLoading) setSelectedApplication(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {detailsLoading || !selectedApplication ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2 size={30} className="animate-spin text-[#280047]" />
              </div>
            ) : (
              <>
                {/* Modal header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E1EC] bg-white px-5 py-5 sm:px-7">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#BF1829]">
                      Admissions
                    </p>
                    <h2
                      id="application-modal-title"
                      className="mt-1 text-xl font-bold text-[#28212F]"
                    >
                      Application Details
                    </h2>
                    <p className="mt-1 text-xs text-[#817887]">
                      {selectedApplication.applicationNumber}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedApplication(null)}
                    disabled={actionLoading}
                    aria-label="Close application details"
                    className="rounded-lg p-2 text-[#817887] transition hover:bg-[#F1EAF7] hover:text-[#280047]"
                  >
                    <X size={21} />
                  </button>
                </div>

                <div className="space-y-7 p-5 sm:p-7">
                  {notice && (
                    <div className="flex items-start gap-2 rounded-xl border border-[#E8E1EC] bg-[#F7F5F9] p-3 text-sm text-[#51465A]">
                      <AlertCircle size={17} className="mt-0.5 shrink-0" />
                      {notice}
                    </div>
                  )}

                  {/* Applicant profile */}
                  <section>
                    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#F7F5F9] p-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EDE5F4] text-xl font-bold text-[#280047]">
                        {(selectedApplication.applicantName || "A")
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-[#28212F]">
                          {selectedApplication.applicantName}
                        </h3>
                        <p className="mt-1 text-sm text-[#817887]">
                          {selectedApplication.email}
                        </p>
                      </div>

                      <StatusBadge status={selectedApplication.status} />
                    </div>
                  </section>

                  {/* Applicant information */}
                  <section>
                    <h3 className="mb-4 text-sm font-bold text-[#280047]">
                      Applicant Information
                    </h3>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      <DetailItem
                        icon={Hash}
                        label="Application Number"
                        value={selectedApplication.applicationNumber}
                      />
                      <DetailItem
                        icon={Mail}
                        label="Email Address"
                        value={selectedApplication.email}
                      />
                      <DetailItem
                        icon={Phone}
                        label="Phone"
                        value={selectedApplication.phone}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Date of Birth"
                        value={formatDate(selectedApplication.dateOfBirth)}
                      />
                      <DetailItem
                        icon={Users}
                        label="Gender"
                        value={selectedApplication.gender}
                      />
                      <DetailItem
                        icon={GraduationCap}
                        label="Highest Education"
                        value={selectedApplication.highestEducation}
                      />
                      <DetailItem
                        icon={GraduationCap}
                        label="Previous Institution"
                        value={selectedApplication.previousInstitution}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Graduation Year"
                        value={selectedApplication.graduationYear}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Application Date"
                        value={formatDateTime(selectedApplication.appliedAt)}
                      />
                    </div>

                    <div className="mt-5">
                      <DetailItem
                        icon={MapPin}
                        label="Address"
                        value={[
                          selectedApplication.address,
                          selectedApplication.city,
                          selectedApplication.province,
                          selectedApplication.postalCode,
                          selectedApplication.country,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      />
                    </div>
                  </section>

                  <div className="border-t border-[#E8E1EC]" />

                  {/* Program details */}
                  <section>
                    <h3 className="mb-4 text-sm font-bold text-[#280047]">
                      Program Information
                    </h3>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <DetailItem
                        icon={GraduationCap}
                        label="Applied Program"
                        value={selectedApplication.program?.name}
                      />
                      <DetailItem
                        icon={Hash}
                        label="Program Code"
                        value={selectedApplication.program?.code}
                      />
                      <DetailItem
                        icon={Users}
                        label="Department"
                        value={selectedApplication.program?.department?.name}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Intake"
                        value={selectedApplication.intakeName}
                      />
                    </div>
                  </section>

                  <div className="border-t border-[#E8E1EC]" />

                  {/* Status management */}
                  <section>
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#280047]">
                      <ClipboardList size={17} />
                      Application Status
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr]">
                      <select
                        value={newStatus}
                        onChange={(event) => setNewStatus(event.target.value)}
                        className="h-11 rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none focus:border-[#280047]"
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {formatStatus(status)}
                          </option>
                        ))}
                      </select>

                      <input
                        value={statusNote}
                        onChange={(event) => setStatusNote(event.target.value)}
                        placeholder="Add a review note (optional)"
                        className="h-11 rounded-xl border border-[#E8E1EC] px-3 text-sm outline-none focus:border-[#280047]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={updateStatus}
                      disabled={actionLoading || newStatus === selectedApplication.status}
                      className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#280047] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B1760] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading && <Loader2 size={15} className="animate-spin" />}
                      Update Status
                    </button>
                  </section>

                  <div className="border-t border-[#E8E1EC]" />

                  {/* Document management */}
                  <section>
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#280047]">
                      <FileText size={17} />
                      Application Documents
                    </h3>

                    <form
                      onSubmit={uploadDocument}
                      className="rounded-xl border border-dashed border-[#D8CDE0] bg-[#FAF8FB] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <select
                          value={documentType}
                          onChange={(event) => setDocumentType(event.target.value)}
                          className="h-11 rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none"
                        >
                          {DOCUMENT_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {formatDocumentType(type)}
                            </option>
                          ))}
                        </select>

                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(event) =>
                            setDocumentFile(event.target.files?.[0] || null)
                          }
                          className="h-11 w-full rounded-xl border border-[#E8E1EC] bg-white px-3 py-2 text-xs"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={actionLoading || !documentFile}
                        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#280047] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B1760] disabled:opacity-50"
                      >
                        <Upload size={15} />
                        Upload Document
                      </button>

                      <p className="mt-2 text-xs text-[#817887]">
                        PDF, JPG and PNG files. Maximum file size: 10 MB.
                      </p>
                    </form>

                    <div className="mt-4 space-y-2">
                      {selectedApplication.documents?.map((document) => (
                        <div
                          key={document.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E1EC] p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-[#F1EAF7] p-2 text-[#280047]">
                              <FileText size={18} />
                            </div>

                            <div className="min-w-0">
                              <p className="break-all text-sm font-semibold text-[#28212F]">
                                {document.originalName}
                              </p>
                              <p className="mt-1 text-xs text-[#817887]">
                                {formatDocumentType(document.documentType)} ·{" "}
                                {formatFileSize(document.fileSize)} ·{" "}
                                {formatDate(document.uploadedAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => downloadDocument(document)}
                              title="Download document"
                              className="rounded-lg p-2 text-[#280047] transition hover:bg-[#F1EAF7]"
                            >
                              <Download size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteDocument(document.id)}
                              title="Delete document"
                              disabled={actionLoading}
                              className="rounded-lg p-2 text-[#BF1829] transition hover:bg-[#FBECEE] disabled:opacity-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </div>
                      ))}

                      {!selectedApplication.documents?.length && (
                        <p className="rounded-xl bg-[#FAF8FB] px-4 py-6 text-center text-sm text-[#817887]">
                          No documents uploaded yet.
                        </p>
                      )}
                    </div>
                  </section>

                  <div className="border-t border-[#E8E1EC]" />

                  {/* Offer management */}
                  <section>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-[#280047]">
                        <Send size={17} />
                        Admission Offer
                      </h3>

                      <OfferBadge status={selectedApplication.offerResponse} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <DetailItem
                        icon={CalendarDays}
                        label="Offer Issued"
                        value={formatDateTime(selectedApplication.offerIssuedAt)}
                      />
                      <DetailItem
                        icon={CalendarDays}
                        label="Offer Expiry"
                        value={formatDateTime(selectedApplication.offerExpiresAt)}
                      />
                      <DetailItem
                        icon={CheckCircle2}
                        label="Applicant Response Date"
                        value={formatDateTime(selectedApplication.offerResponseAt)}
                      />
                    </div>

                    {selectedApplication.status === "APPROVED" &&
                      selectedApplication.offerResponse !== "ACCEPTED" && (
                        <div className="mt-5 rounded-xl border border-[#E8E1EC] bg-[#FAF8FB] p-4">
                          <p className="mb-3 text-sm font-semibold text-[#28212F]">
                            Issue or reissue offer
                          </p>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1.5 block text-xs font-semibold text-[#817887]">
                                Offer expiry date
                              </label>
                              <input
                                type="date"
                                value={offerExpiry}
                                onChange={(event) => setOfferExpiry(event.target.value)}
                                min={new Date().toISOString().slice(0, 10)}
                                className="h-11 w-full rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none"
                              />
                            </div>

                            <div>
                              <label className="mb-1.5 block text-xs font-semibold text-[#817887]">
                                Offer notes
                              </label>
                              <input
                                value={offerNotes}
                                onChange={(event) => setOfferNotes(event.target.value)}
                                placeholder="Enter offer notes"
                                className="h-11 w-full rounded-xl border border-[#E8E1EC] bg-white px-3 text-sm outline-none"
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={issueOffer}
                            disabled={actionLoading}
                            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#BF1829] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A71322] disabled:opacity-50"
                          >
                            <Send size={15} />
                            {selectedApplication.offerResponse === "PENDING"
                              ? "Reissue Offer"
                              : "Issue Admission Offer"}
                          </button>
                        </div>
                      )}

                    {selectedApplication.status !== "APPROVED" && (
                      <p className="mt-4 rounded-xl bg-[#F7F5F9] p-3 text-xs text-[#817887]">
                        An offer can only be issued after the application is approved.
                      </p>
                    )}

                    {selectedApplication.offerNotes && (
                      <div className="mt-4">
                        <DetailItem
                          icon={FileText}
                          label="Offer Notes"
                          value={selectedApplication.offerNotes}
                        />
                      </div>
                    )}
                  </section>

                  <div className="border-t border-[#E8E1EC]" />

                  {/* Application history */}
                  <section>
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#280047]">
                      <History size={17} />
                      Application History
                    </h3>

                    <div className="space-y-4">
                      {selectedApplication.history?.map((entry) => (
                        <div
                          key={entry.id}
                          className="relative border-l-2 border-[#E8E1EC] pb-2 pl-4 last:pb-0"
                        >
                          <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#280047]" />

                          <p className="text-sm font-bold text-[#28212F]">
                            {formatStatus(entry.action)}
                          </p>

                          {entry.previousStatus && (
                            <p className="mt-1 text-xs text-[#817887]">
                              {formatStatus(entry.previousStatus)} →{" "}
                              {formatStatus(entry.newStatus)}
                            </p>
                          )}

                          {entry.note && (
                            <p className="mt-1 text-sm text-[#716B76]">
                              {entry.note}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-[#817887]">
                            {formatDateTime(entry.createdAt)}
                            {entry.changedBy ? ` · ${entry.changedBy}` : ""}
                          </p>
                        </div>
                      ))}

                      {!selectedApplication.history?.length && (
                        <p className="text-sm text-[#817887]">
                          No application history available.
                        </p>
                      )}
                    </div>
                  </section>
                </div>

                {/* Modal footer */}
                <div className="sticky bottom-0 flex justify-end border-t border-[#E8E1EC] bg-[#FAF8FB] px-5 py-4 sm:px-7">
                  <button
                    type="button"
                    onClick={() => setSelectedApplication(null)}
                    className="rounded-xl bg-[#280047] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B1760]"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function documentCreateLink(url, filename) {
  const link = window.document.createElement("a");
  link.href = url;
  link.download = filename || "admission-document";
  window.document.body.appendChild(link);
  return link;
}
