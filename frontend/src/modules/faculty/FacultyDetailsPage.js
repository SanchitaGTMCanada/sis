"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  Clipboard,
  GraduationCap,
  Mail,
  Phone,
  Pencil,
  Save,
  ShieldCheck,
  UserRound,
  X,
  Loader2,
} from "lucide-react";
import { getStaffById, getDepartments, updateStaff } from "@/lib/api";

const EMPTY_FORM = {
  staffCode: "",
  name: "",
  email: "",
  phone: "",
  departmentId: "",
  designation: "",
  joinedDate: "",
  isActive: true,
};

function FormField({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#4A2865]">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

export default function FacultyDetailsPage() {
  const { id } = useParams();
  const [faculty, setFaculty] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadFaculty = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError("");
      const result = await getStaffById(id);
      const record = result?.data || result;
      if (!record?.id) throw new Error("Faculty member not found.");
      if (String(record.staffRole || "").toLowerCase() !== "faculty") {
        throw new Error("This staff record is not registered as faculty.");
      }
      setFaculty(record);
    } catch (err) {
      setError(err.message || "Unable to load faculty details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadFaculty();
    getDepartments()
      .then((result) => setDepartments(result?.data || []))
      .catch((err) => console.error("Unable to load departments:", err));
  }, [loadFaculty]);

  const startEditing = () => {
    setForm({
      staffCode: faculty.staffCode || "",
      name: faculty.name || "",
      email: faculty.email || "",
      phone: faculty.phone || "",
      departmentId: String(faculty.departmentId || ""),
      designation: faculty.designation || "",
      joinedDate: faculty.joinedDate
        ? new Date(faculty.joinedDate).toISOString().slice(0, 10)
        : "",
      isActive: Boolean(faculty.isActive),
    });
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.departmentId) {
      setError("Please select a department.");
      return;
    }
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      await updateStaff(faculty.id, {
        staffCode: form.staffCode.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        departmentId: Number(form.departmentId),
        staffRole: "Faculty",
        designation: form.designation.trim(),
        joinedDate: form.joinedDate,
        isActive: form.isActive,
      });
      await loadFaculty();
      setEditing(false);
      setSuccess("Faculty details updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update faculty details.");
    } finally {
      setSaving(false);
    }
  };

  const copyFacultyId = async () => {
    if (!faculty?.staffCode) return;
    try {
      await navigator.clipboard.writeText(faculty.staffCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Unable to copy faculty ID.");
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not provided";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not provided";
    return date.toLocaleDateString("en-IN", {
      day: "2-digit", month: "long", year: "numeric",
    });
  };

  const initials = (name = "Faculty") => name.trim().split(/\s+/).slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase()).join("");

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F5F9] p-6">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-8 w-48 rounded bg-[#E8E1EC]" />
          <div className="h-64 rounded-3xl bg-[#E8E1EC]" />
          <div className="h-80 rounded-3xl bg-[#E8E1EC]" />
        </div>
      </main>
    );
  }

  if (!faculty) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5F9] px-5">
        <div className="w-full max-w-md rounded-3xl border border-[#E8E1EC] bg-white p-8 text-center shadow-lg">
          <GraduationCap className="mx-auto mb-4 text-[#280047]" size={38} />
          <h1 className="text-xl font-bold text-[#280047]">Faculty profile unavailable</h1>
          <p className="mt-2 text-sm text-[#756B7D]">{error || "The requested faculty record could not be found."}</p>
          <Link href="/faculty" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white">
            <ArrowLeft size={16} /> Back to Faculty
          </Link>
        </div>
      </main>
    );
  }

  const info = [
    { label: "Email address", value: faculty.email || "Not provided", icon: Mail },
    { label: "Phone number", value: faculty.phone || "Not provided", icon: Phone },
    { label: "Department", value: faculty.department?.name || "Not assigned", icon: Building2 },
    { label: "Designation", value: faculty.designation || "Not provided", icon: GraduationCap },
    { label: "Joining date", value: formatDate(faculty.joinedDate), icon: CalendarDays },
  ];

  return (
    <main className="min-h-screen bg-[#F7F5F9] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/faculty" className="inline-flex items-center gap-2 text-sm font-semibold text-[#280047] hover:underline">
              <ArrowLeft size={17} /> Back to Faculty Directory
            </Link>
            <p className="mt-3 text-xs font-medium text-[#756B7D]">Administration / Faculty / Faculty Profile</p>
          </div>
          {!editing ? (
            <button onClick={startEditing} className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#1C0035]">
              <Pencil size={16} /> Edit Faculty
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} disabled={saving} className="inline-flex items-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-sm font-semibold text-[#4A2865]">
                <X size={16} /> Cancel
              </button>
              <button type="submit" form="faculty-edit-form" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {success && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"><Check size={17} />{success}</div>}
        {error && <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><span>{error}</span><button onClick={() => setError("")}><X size={16} /></button></div>}

        {editing && (
          <form id="faculty-edit-form" onSubmit={handleSave} className="overflow-hidden rounded-3xl border border-[#E8E1EC] bg-white shadow-sm">
            <div className="border-b border-[#E8E1EC] bg-[#F7F5F9] px-6 py-5">
              <h2 className="text-lg font-extrabold text-[#280047]">Edit Faculty Information</h2>
              <p className="mt-1 text-xs text-[#756B7D]">Update the faculty member's existing record.</p>
            </div>
            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Faculty ID"><input value={form.staffCode} disabled className="faculty-input" /></FormField>
              <FormField label="Full name" required><input name="name" value={form.name} onChange={handleChange} required className="faculty-input" /></FormField>
              <FormField label="Email address" required><input name="email" type="email" value={form.email} onChange={handleChange} required className="faculty-input" /></FormField>
              <FormField label="Phone number"><input name="phone" value={form.phone} onChange={handleChange} className="faculty-input" /></FormField>
              <FormField label="Department" required>
                <select name="departmentId" value={form.departmentId} onChange={handleChange} required className="faculty-input">
                  <option value="">Select department</option>
                  {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                </select>
              </FormField>
              <FormField label="Designation" required><input name="designation" value={form.designation} onChange={handleChange} required className="faculty-input" placeholder="e.g. Professor" /></FormField>
              <FormField label="Joining date"><input name="joinedDate" type="date" value={form.joinedDate} onChange={handleChange} className="faculty-input" /></FormField>
              <FormField label="Faculty status">
                <select name="isActive" value={String(form.isActive)} onChange={handleChange} className="faculty-input">
                  <option value="true">Active</option><option value="false">Inactive</option>
                </select>
              </FormField>
            </div>
          </form>
        )}

        <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#280047] via-[#35105C] to-[#1C0035] p-6 shadow-xl sm:p-9">
          <GraduationCap className="pointer-events-none absolute -right-8 -top-10 text-white/10" size={230} strokeWidth={1} />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[30px] border-4 border-white bg-gradient-to-br from-[#BF1829] to-[#FAB23D] text-3xl font-extrabold text-white sm:h-36 sm:w-36">
              {initials(faculty.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${faculty.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                  {faculty.isActive ? "Active Faculty" : "Inactive Faculty"}
                </span>
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">Faculty</span>
              </div>
              <h1 className="break-words text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{faculty.name}</h1>
              <p className="mt-2 text-base font-semibold text-white/80">{faculty.designation || "Faculty Member"}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/85">
                <span className="inline-flex items-center gap-2"><Building2 size={16} />{faculty.department?.name || "No Department"}</span>
                <span className="inline-flex items-center gap-2"><CalendarDays size={16} />Joined {formatDate(faculty.joinedDate)}</span>
              </div>
            </div>
          </div>
          <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 sm:px-5">
            <div><p className="text-[11px] font-bold uppercase tracking-widest text-white/70">Faculty Identification</p><p className="mt-1 text-lg font-extrabold tracking-wide text-white">{faculty.staffCode || "Not assigned"}</p></div>
            <button onClick={copyFacultyId} className="inline-flex items-center gap-2 rounded-xl bg-[#FAB23D] px-4 py-2.5 text-xs font-bold text-[#1C0035] hover:bg-white">{copied ? <Check size={15} /> : <Clipboard size={15} />}{copied ? "Copied" : "Copy ID"}</button>
          </div>
        </section>

        <section className="rounded-[26px] border border-[#E8E1EC] bg-white p-6 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#4A2865]"><UserRound size={21} /></div>
            <div><h2 className="text-lg font-extrabold text-[#280047]">Faculty Information</h2><p className="text-xs text-[#756B7D]">Contact and employment details</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {info.map((item) => {
              const Icon = item.icon;
              return <div key={item.label} className="rounded-2xl border border-[#E8E1EC] bg-[#FEFDFE] p-4">
                <div className="flex items-center gap-2 text-[#4A2865]"><Icon size={16} /><span className="text-[11px] font-bold uppercase tracking-wider">{item.label}</span></div>
                <p className="mt-3 break-words text-sm font-bold text-[#1C0035]">{item.value}</p>
              </div>;
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E8E1EC] bg-white p-5">
          <div className="flex items-center gap-3"><ShieldCheck className="text-[#4A2865]" size={22} /><div><h3 className="font-bold text-[#1C0035]">Faculty Record</h3><p className="mt-1 text-xs text-[#756B7D]">This profile displays the faculty information currently stored in the staff records.</p></div></div>
        </section>
      </div>
      <style jsx>{`
        .faculty-input { width: 100%; border: 1px solid #E8E1EC; border-radius: 11px; padding: 12px 14px; font-size: 14px; color: #1C0035; outline: none; background: #fff; }
        .faculty-input:focus { border-color: #280047; box-shadow: 0 0 0 3px rgba(40,0,71,.12); }
        .faculty-input:disabled { background: #F1EDF4; color: #756B7D; cursor: not-allowed; }
      `}</style>
    </main>
  );
}
