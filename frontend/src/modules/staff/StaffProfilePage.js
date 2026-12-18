
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  Clipboard,
  Clock3,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
  UserRoundCog,
  Users,
  Pencil,
  Sparkles,
  BookOpen,
  MapPin,
  Save,
  X,
  Loader2,
} from "lucide-react";

import {
  getStaffById,
  getDepartments,
  updateStaff,
} from "@/lib/api";

const roles = ["Administrator", "Faculty", "Accountant", "Staff"];

const emptyForm = {
  staffCode: "",
  name: "",
  email: "",
  phone: "",
  departmentId: "",
  staffRole: "",
  designation: "",
  joinedDate: "",
  isActive: true,
};

export default function StaffProfilePage() {
  const params = useParams();
  const staffId = params?.id;

  const [staff, setStaff] = useState(null);
  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [copied, setCopied] = useState(false);

  // Load staff profile
  const loadStaff = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getStaffById(staffId);
      const staffData = result?.data || result;

      if (!staffData?.id) {
        throw new Error("Staff member not found.");
      }

      setStaff(staffData);
    } catch (err) {
      setError(err.message || "Unable to load staff profile.");
    } finally {
      setLoading(false);
    }
  };

  // Load departments
  const loadDepartments = async () => {
    try {
      const result = await getDepartments();
      setDepartments(result.data || []);
    } catch (err) {
      console.error("Unable to load departments:", err);
    }
  };

  useEffect(() => {
    if (!staffId) return;

    loadStaff();
    loadDepartments();
  }, [staffId]);

  // Convert staff data into editable form
  const populateForm = (item) => {
    setForm({
      staffCode: item.staffCode || "",
      name: item.name || "",
      email: item.email || "",
      phone: item.phone || "",
      departmentId: String(item.departmentId || ""),
      staffRole: item.staffRole || "",
      designation: item.designation || "",
      joinedDate: item.joinedDate
        ? new Date(item.joinedDate).toISOString().split("T")[0]
        : "",
      isActive: Boolean(item.isActive),
    });
  };

  // Open edit mode
  const handleEdit = () => {
    populateForm(staff);
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    populateForm(staff);
    setIsEditing(false);
    setError("");
  };

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "isActive" ? value === "true" : value,
    }));
  };

  // Save staff details
  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.departmentId) {
      setError("Please select a department.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        staffCode: form.staffCode.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        departmentId: Number(form.departmentId),
        staffRole: form.staffRole,
        designation: form.designation.trim(),
        joinedDate: form.joinedDate,
        isActive: form.isActive,
      };

      await updateStaff(staff.id, payload);

      // Fetch updated profile from backend
      const result = await getStaffById(staffId);
      const updatedStaff = result?.data || result;

      setStaff(updatedStaff);
      setIsEditing(false);
      setSuccess("Staff profile updated successfully.");

    } catch (err) {
      setError(err.message || "Unable to update staff profile.");
    } finally {
      setSaving(false);
    }
  };

  // Copy staff ID
  const handleCopy = async () => {
    if (!staff?.staffCode) return;

    try {
      await navigator.clipboard.writeText(staff.staffCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy staff ID.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not provided";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    if (!name) return "ST";

    return name
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  };

  const getRoleLabel = (role) => {
    if (!role) return "Not assigned";

    return role
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const details = staff
    ? [
        {
          label: "Full Name",
          value: staff.name || "Not provided",
          icon: UserRound,
        },
        {
          label: "Email Address",
          value: staff.email || "Not provided",
          icon: Mail,
        },
        {
          label: "Phone Number",
          value: staff.phone || "Not provided",
          icon: Phone,
        },
        {
          label: "Department",
          value: staff.department?.name || "Not assigned",
          icon: Building2,
        },
        {
          label: "Designation",
          value: staff.designation || "Not provided",
          icon: BriefcaseBusiness,
        },
        {
          label: "Staff Role",
          value: getRoleLabel(staff.staffRole),
          icon: ShieldCheck,
        },
      ]
    : [];

  const quickInfo = staff
    ? [
        {
          label: "Department",
          value: staff.department?.name || "Not assigned",
          icon: Building2,
          color: "bg-[#FFF2D9] text-[#4A2865]",
        },
        {
          label: "Designation",
          value: staff.designation || "Not provided",
          icon: BriefcaseBusiness,
          color: "bg-[#FCE8E9] text-[#BF1829]",
        },
        {
          label: "Staff Role",
          value: getRoleLabel(staff.staffRole),
          icon: UserRoundCog,
          color: "bg-[#F7F5F9] text-[#4A2865]",
        },
      ]
    : [];

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-[#F7F5F9] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-6xl animate-pulse space-y-6">
          <div className="h-8 w-52 rounded-lg bg-[#EEE8F2]" />
          <div className="h-64 rounded-[30px] bg-[#EEE8F2]" />
          <div className="grid gap-5 md:grid-cols-3">
            <div className="h-32 rounded-2xl bg-[#EEE8F2]" />
            <div className="h-32 rounded-2xl bg-[#EEE8F2]" />
            <div className="h-32 rounded-2xl bg-[#EEE8F2]" />
          </div>
          <div className="h-72 rounded-[26px] bg-[#EEE8F2]" />
        </div>
      </main>
    );
  }

  // Error state
  if (error && !staff) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F5F9] px-5">
        <div className="w-full max-w-md rounded-3xl border border-[#E8E1EC] bg-[#FFFFFF] p-8 text-center shadow-xl">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF2D9] text-[#4A2865]">
            <UserRound size={30} />
          </div>

          <h2 className="text-xl font-bold text-[#280047]">
            Staff profile unavailable
          </h2>

          <p className="mt-2 text-sm text-[#756B7D]">{error}</p>

          <Link
            href="/staff"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1C0035]"
          >
            <ArrowLeft size={16} />
            Back to Staff
          </Link>
        </div>
      </main>
    );
  }

  if (!staff) return null;

  return (
    <main className="min-h-screen bg-[#F7F5F9] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">

        {/* Navigation and actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/staff"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#280047] hover:text-[#280047]"
            >
              <ArrowLeft size={17} />
              Back to Staff Management
            </Link>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-[#756B7D]">
              <span>Administration</span>
              <span>/</span>
              <span>Staff Management</span>
              <span>/</span>
              <span className="text-[#280047]">Staff Profile</span>
            </div>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={handleEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#280047]/20 transition hover:-translate-y-0.5 hover:bg-[#1C0035]"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E1EC] bg-white px-4 py-3 text-sm font-semibold text-[#4A2865] hover:bg-[#F7F5F9] disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                form="staff-profile-form"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#1C0035] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        {success && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <span className="flex items-center gap-2">
              <Check size={17} />
              {success}
            </span>
            <button onClick={() => setSuccess("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {error && staff && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Edit form */}
        {isEditing && (
          <form
            id="staff-profile-form"
            onSubmit={handleSave}
            className="overflow-hidden rounded-[26px] border border-[#E8E1EC] bg-[#FFFFFF] shadow-lg shadow-[#1C0035]/5"
          >
            <div className="border-b border-[#E8E1EC] bg-[#F7F5F9] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8E1EC] text-[#4A2865]">
                  <Pencil size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#280047]">
                    Edit Staff Information
                  </h2>
                  <p className="text-xs text-[#756B7D]">
                    Update the information for {staff.name}.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Staff ID">
                <input
                  value={form.staffCode}
                  disabled
                  className="profile-input disabled:bg-[#F1EDF4] disabled:text-gray-500"
                />
              </FormField>

              <FormField label="Full Name" required>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="profile-input"
                  placeholder="Enter full name"
                />
              </FormField>

              <FormField label="Email Address" required>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="profile-input"
                  placeholder="name@example.com"
                />
              </FormField>

              <FormField label="Phone Number">
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="profile-input"
                  placeholder="+91 XXXXX XXXXX"
                />
              </FormField>

              <FormField label="Department" required>
                <select
                  name="departmentId"
                  value={form.departmentId}
                  onChange={handleChange}
                  required
                  className="profile-input"
                >
                  <option value="">Select department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Designation" required>
                <input
                  name="designation"
                  value={form.designation}
                  onChange={handleChange}
                  required
                  className="profile-input"
                  placeholder="e.g. Assistant Professor"
                />
              </FormField>

              <FormField label="Staff Role" required>
                <select
                  name="staffRole"
                  value={form.staffRole}
                  onChange={handleChange}
                  required
                  className="profile-input"
                >
                  <option value="">Select role</option>
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Joining Date" required>
                <input
                  name="joinedDate"
                  type="date"
                  value={form.joinedDate}
                  onChange={handleChange}
                  required
                  className="profile-input"
                />
              </FormField>

              <FormField label="Account Status">
                <select
                  name="isActive"
                  value={String(form.isActive)}
                  onChange={handleChange}
                  className="profile-input"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </FormField>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E8E1EC] bg-[#F7F5F9] px-6 py-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-[#E8E1EC] bg-white px-5 py-2.5 text-sm font-semibold text-[#4A2865] hover:bg-[#F7F5F9] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || departments.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-[#280047] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1C0035] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Staff Details"}
              </button>
            </div>
          </form>
        )}

        {/* Profile identity */}
        <section className="relative overflow-hidden rounded-[30px] border border-[#E8E1EC] bg-gradient-to-br from-[#280047] via-[#35105C] to-[#1C0035] p-6 shadow-xl shadow-[#1C0035]/10 sm:p-9">
          <div className="pointer-events-none absolute -right-8 -top-12 text-white/10">
            <GraduationCap size={230} strokeWidth={1} />
          </div>

          <div className="pointer-events-none absolute right-40 top-8 hidden text-white/10 lg:block">
            <BookOpen size={75} strokeWidth={1.2} />
          </div>

          <div className="pointer-events-none absolute bottom-5 right-12 text-white/10">
            <Sparkles size={55} strokeWidth={1.2} />
          </div>

          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-[30px] border-[5px] border-[#FFFFFF] bg-gradient-to-br from-[#280047] via-[#BF1829] to-[#FAB23D] text-3xl font-bold text-white shadow-xl shadow-[#1C0035]/25 sm:h-36 sm:w-36 sm:rounded-[36px] sm:text-4xl">
              {getInitials(staff.name)}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                    staff.isActive
                      ? "bg-[#D8F2E3] text-[#187044]"
                      : "bg-[#FBE0E0] text-[#A52A2A]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      staff.isActive ? "bg-[#23945A]" : "bg-[#C83D3D]"
                    }`}
                  />
                  {staff.isActive ? "Active Staff" : "Inactive Staff"}
                </span>

                <span className="rounded-full border border-[#E8E1EC] bg-[#FFF8E9]/80 px-3 py-1.5 text-xs font-semibold text-[#4A2865]">
                  {getRoleLabel(staff.staffRole)}
                </span>
              </div>

              <h1 className="break-words text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {staff.name}
              </h1>

              <p className="mt-2 text-base font-semibold text-white/80 sm:text-lg">
                {staff.designation || "Staff Member"}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium text-white/85">
                <span className="flex items-center gap-2">
                  <Building2 size={16} />
                  {staff.department?.name || "No Department"}
                </span>

                <span className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  Joined {formatDate(staff.joinedDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Staff ID */}
          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 sm:px-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70">
                Staff Identification
              </p>

              <p className="mt-1 text-lg font-extrabold tracking-wide text-white">
                {staff.staffCode}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-[#FAB23D] bg-[#FAB23D] px-4 py-2.5 text-xs font-bold text-[#1C0035] transition hover:bg-white"
            >
              {copied ? <Check size={15} /> : <Clipboard size={15} />}
              {copied ? "Copied" : "Copy ID"}
            </button>
          </div>
        </section>

        {/* Professional overview */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#4A2865]">
              <Sparkles size={19} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#280047]">
                Professional Overview
              </h2>
              <p className="text-xs text-[#756B7D]">
                A quick look at staff information
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickInfo.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="group rounded-2xl border border-[#E8E1EC] bg-[#FFFFFF] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#FAB23D] hover:bg-[#F7F5F9] hover:shadow-lg hover:shadow-[#1C0035]/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#756B7D]">
                        {item.label}
                      </p>

                      <p className="mt-3 break-words text-base font-bold text-[#1C0035]">
                        {item.value}
                      </p>
                    </div>

                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Information panels */}
        <div className="grid gap-6 lg:grid-cols-5">

          {/* Personal information */}
          <section className="rounded-[26px] border border-[#E8E1EC] bg-[#FFFFFF] p-6 shadow-lg shadow-[#1C0035]/5 lg:col-span-3 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#4A2865]">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#280047]">
                  Personal Information
                </h2>
                <p className="text-xs text-[#756B7D]">
                  Contact and personal details
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {details.slice(0, 3).map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[#E8E1EC] bg-[#FFFFFF] p-4 transition hover:bg-[#F7F5F9]"
                  >
                    <div className="flex items-center gap-2 text-[#4A2865]">
                      <Icon size={16} />
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        {item.label}
                      </span>
                    </div>

                    <p className="mt-3 break-words text-sm font-bold text-[#1C0035]">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Employment information */}
          <section className="rounded-[26px] border border-[#E8E1EC] bg-[#FFFFFF] p-6 shadow-lg shadow-[#1C0035]/5 lg:col-span-2 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#4A2865]">
                <BriefcaseBusiness size={21} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#280047]">
                  Employment Details
                </h2>
                <p className="text-xs text-[#756B7D]">
                  Role and employment status
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {details.slice(3).map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-2xl border border-[#E8E1EC] bg-[#FFFFFF] p-4 transition hover:bg-[#F7F5F9]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8E1EC] text-[#4A2865]">
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#756B7D]">
                        {item.label}
                      </p>

                      <p className="mt-1 break-words text-sm font-bold text-[#1C0035]">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="flex items-start gap-3 rounded-2xl border border-[#E8E1EC] bg-[#FFFFFF] p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8E1EC] text-[#4A2865]">
                  <Clock3 size={17} />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#756B7D]">
                    Joining Date
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#1C0035]">
                    {formatDate(staff.joinedDate)}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <section className="relative overflow-hidden rounded-[24px] border border-[#E8E1EC] bg-gradient-to-r from-[#F7F5F9] via-[#F7F5F9] to-[#F7F5F9] p-6 sm:p-7">
          <div className="pointer-events-none absolute -right-4 -top-8 text-white/10">
            <Users size={125} strokeWidth={1} />
          </div>

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF2D9] text-[#4A2865]">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="font-bold text-[#1C0035]">
                  Staff Record
                </h3>

                <p className="mt-1 text-xs text-[#756B7D]">
                  Staff information is maintained in the institution's records.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-[#4A2865]">
              <MapPin size={15} />
              Institution Staff Directory
            </div>
          </div>
        </section>
      </div>

      <style jsx>{`
        .profile-input {
          width: 100%;
          border: 1px solid #E8E1EC;
          border-radius: 11px;
          padding: 12px 14px;
          font-size: 14px;
          color: #1C0035;
          outline: none;
          background: #ffffff;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .profile-input:focus {
          border-color: #280047;
          box-shadow: 0 0 0 3px rgba(40, 0, 71, 0.14);
        }

        .profile-input::placeholder {
          color: #8A8290;
        }

        .profile-input:disabled {
          cursor: not-allowed;
        }
      `}</style>
    </main>
  );
}

function FormField({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#4A2865]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}
