
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Building2,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  X,
  Mail,
  Phone,
  Briefcase,
  Filter,
  ChevronDown,
  Clock3,
  RefreshCw,
} from "lucide-react";

import {
  getStaff,
  createStaff,
  updateStaff,
  toggleStaffStatus,
  deleteStaff,
  getDepartments,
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
  joinedDate: new Date().toISOString().split("T")[0],
  isActive: true,
};

export default function StaffPage() {
  const router = useRouter();
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [showModal, setShowModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [viewStaff, setViewStaff] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStaff();
      setStaff(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load staff members.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDepartments = useCallback(async () => {
    try {
      const response = await getDepartments();
      setDepartments(response.data || []);
    } catch (err) {
      console.error("Failed to load departments:", err);
      setDepartments([]);
    }
  }, []);

  useEffect(() => {
    loadStaff();
    loadDepartments();
  }, [loadStaff, loadDepartments]);

  const filteredStaff = useMemo(() => {
    return staff.filter((item) => {
      const searchValue = search.toLowerCase();

      const searchMatch =
        (item.name || "").toLowerCase().includes(searchValue) ||
        (item.email || "").toLowerCase().includes(searchValue) ||
        (item.staffCode || "").toLowerCase().includes(searchValue);

      const departmentMatch =
        departmentFilter === "All Departments" ||
        String(item.departmentId) === departmentFilter;

      const roleMatch =
        roleFilter === "All Roles" || item.staffRole === roleFilter;

      const statusMatch =
        statusFilter === "All Status" ||
        (statusFilter === "Active" && item.isActive) ||
        (statusFilter === "Inactive" && !item.isActive);

      return (
        searchMatch &&
        departmentMatch &&
        roleMatch &&
        statusMatch
      );
    });
  }, [staff, search, departmentFilter, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: staff.length,
    active: staff.filter((item) => item.isActive).length,
    inactive: staff.filter((item) => !item.isActive).length,
    departments: new Set(staff.map((item) => item.departmentId)).size,
  }), [staff]);

  const openAddModal = () => {
    setSelectedStaff(null);
    setForm({
      ...emptyForm,
      departmentId: departments[0]?.id
        ? String(departments[0].id)
        : "",
    });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setSelectedStaff(item);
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
      isActive: item.isActive,
    });

    setError("");
    setShowModal(true);
  };

  // Open the edit modal when arriving from a staff profile URL, e.g. /staff?edit=12.
  useEffect(() => {
    if (loading || showModal || typeof window === "undefined") return;

    const editId = new URLSearchParams(window.location.search).get("edit");
    if (!editId) return;

    const itemToEdit = staff.find((item) => String(item.id) === String(editId));
    if (!itemToEdit) return;

    openEditModal(itemToEdit);

    // Clear the query so closing the modal does not reopen it on the next render.
    window.history.replaceState({}, "", "/staff");
  }, [staff, loading, showModal]);

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setSelectedStaff(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.departmentId) {
      setError("Please select a department.");
      return;
    }

    try {
      setSaving(true);
      setError("");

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

      if (selectedStaff) {
        await updateStaff(selectedStaff.id, payload);
        setSuccess("Staff member updated successfully.");
      } else {
        await createStaff(payload);
        setSuccess("Staff member created successfully.");
      }

      setShowModal(false);
      setSelectedStaff(null);
      setForm(emptyForm);

      await loadStaff();
    } catch (err) {
      setError(err.message || "Failed to save staff member.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const action = item.isActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} ${item.name}?`)) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await toggleStaffStatus(item.id);
      setSuccess(`Staff member ${action}d successfully.`);
      await loadStaff();
    } catch (err) {
      setError(err.message || "Failed to update staff status.");
    }
  };

  const handleDeleteStaff = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${item.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteStaff(item.id);
      setSuccess(`${item.name} was deleted successfully.`);
      await loadStaff();
    } catch (err) {
      setError(err.message || "Failed to delete staff member.");
    }
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const getAvatarColor = (name = "") => {
    const colors = [
      "bg-purple-100 text-purple-700",
      "bg-blue-100 text-blue-700",
      "bg-amber-100 text-amber-700",
      "bg-emerald-100 text-emerald-700",
      "bg-pink-100 text-pink-700",
    ];

    return colors[(name.charCodeAt(0) || 0) % colors.length];
  };

  const formatDate = (date) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7FB] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px] space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
              <span>Administration</span>
              <span>/</span>
              <span className="font-medium text-[#6B21A8]">
                Staff Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#280A47] sm:text-3xl">
              Staff Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage staff members, departments and organizational roles.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#280A47] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/10 transition hover:bg-[#42136E]"
          >
            <Plus size={18} />
            Add Staff Member
          </button>
        </div>

        {/* Notifications */}
        {error && !showModal && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={loadStaff} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <span>{success}</span>
            <button onClick={() => setSuccess("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Staff"
            value={stats.total}
            icon={<Users size={21} />}
            color="purple"
            subtitle="All registered staff"
          />

          <StatCard
            title="Active Staff"
            value={stats.active}
            icon={<UserCheck size={21} />}
            color="green"
            subtitle="Currently active"
          />

          <StatCard
            title="Inactive Staff"
            value={stats.inactive}
            icon={<UserX size={21} />}
            color="orange"
            subtitle="Currently inactive"
          />

          <StatCard
            title="Departments"
            value={stats.departments}
            icon={<Building2 size={21} />}
            color="blue"
            subtitle="Departments represented"
          />
        </div>

        {/* Directory */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:p-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#280A47]">
                Staff Directory
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and manage all institutional staff members.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users size={16} />
              <span>
                Showing{" "}
                <strong className="text-gray-800">
                  {filteredStaff.length}
                </strong>{" "}
                of{" "}
                <strong className="text-gray-800">
                  {staff.length}
                </strong>{" "}
                staff
              </span>

              <button
                onClick={loadStaff}
                title="Refresh staff"
                className="ml-2 rounded-lg p-2 text-gray-400 hover:bg-purple-50 hover:text-purple-700"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-gray-50/60 p-5 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or ID..."
                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <FilterSelect
              value={departmentFilter}
              onChange={setDepartmentFilter}
              options={[
                { value: "All Departments", label: "All Departments" },
                ...departments.map((department) => ({
                  value: String(department.id),
                  label: department.name,
                })),
              ]}
            />

            <FilterSelect
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { value: "All Roles", label: "All Roles" },
                ...roles.map((role) => ({
                  value: role,
                  label: role,
                })),
              ]}
            />

            <FilterSelect
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "All Status", label: "All Status" },
                { value: "Active", label: "Active" },
                { value: "Inactive", label: "Inactive" },
              ]}
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-white">
                <tr className="border-b border-gray-100 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4">Staff Member</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Designation</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <RefreshCw
                        size={25}
                        className="mx-auto mb-3 animate-spin text-purple-600"
                      />
                      <p className="text-sm text-gray-500">
                        Loading staff members...
                      </p>
                    </td>
                  </tr>
                ) : filteredStaff.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-purple-50/30"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${getAvatarColor(item.name)}`}
                        >
                          {getInitials(item.name)}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {item.staffCode} · {item.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.department?.name || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {item.designation}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-purple-50 px-2.5 py-1.5 text-xs font-semibold text-purple-700">
                        {item.staffRole}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={item.isActive ? "Active" : "Inactive"} />
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <ActionButton
                          title="View profile"
                          onClick={() => router.push(`/staff/${item.id}`)}
                        >
                          <Eye size={17} />
                        </ActionButton>

                        <ActionButton
                          title="Edit staff"
                          onClick={() => openEditModal(item)}
                        >
                          <Pencil size={17} />
                        </ActionButton>

                        <ActionButton
                          title={item.isActive ? "Deactivate staff" : "Activate staff"}
                          onClick={() => handleToggleStatus(item)}
                        >
                          <MoreHorizontal size={18} />
                        </ActionButton>

                        <ActionButton
                          title="Delete staff"
                          onClick={() => handleDeleteStaff(item)}
                        >
                          <Trash2 size={17} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && filteredStaff.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <Users
                        size={35}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="font-semibold text-gray-700">
                        No staff members found
                      </p>
                      <p className="mt-1 text-sm text-gray-400">
                        Add a staff member or change your search filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-[#280A47]">
                  {selectedStaff ? "Edit Staff Member" : "Add Staff Member"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the staff member's information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Staff ID" required>
                  <input
                    required
                    value={form.staffCode}
                    onChange={(e) =>
                      setForm({ ...form, staffCode: e.target.value })
                    }
                    placeholder="e.g. STF-001"
                    className="form-input"
                    disabled={!!selectedStaff}
                  />
                </FormField>

                <FormField label="Full Name" required>
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter full name"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Email Address" required>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="name@example.com"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Phone Number">
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+91 XXXXX XXXXX"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Designation" required>
                  <input
                    required
                    value={form.designation}
                    onChange={(e) =>
                      setForm({ ...form, designation: e.target.value })
                    }
                    placeholder="e.g. Assistant Professor"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Department" required>
                  <select
                    required
                    value={form.departmentId}
                    onChange={(e) =>
                      setForm({ ...form, departmentId: e.target.value })
                    }
                    className="form-input"
                  >
                    <option value="">Select department</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>

                  {departments.length === 0 && (
                    <p className="mt-1 text-xs text-red-500">
                      No departments available. Create a department first.
                    </p>
                  )}
                </FormField>

                <FormField label="Staff Role" required>
                  <select
                    required
                    value={form.staffRole}
                    onChange={(e) =>
                      setForm({ ...form, staffRole: e.target.value })
                    }
                    className="form-input"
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
                    required
                    type="date"
                    value={form.joinedDate}
                    onChange={(e) =>
                      setForm({ ...form, joinedDate: e.target.value })
                    }
                    className="form-input"
                  />
                </FormField>

                <FormField label="Account Status">
                  <select
                    value={String(form.isActive)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        isActive: e.target.value === "true",
                      })
                    }
                    className="form-input"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </FormField>
              </div>

              {error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || departments.length === 0}
                  className="rounded-xl bg-[#280A47] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#42136E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : selectedStaff
                      ? "Save Changes"
                      : "Create Staff Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Profile Modal */}
      {viewStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#280A47] p-6 text-white">
              <div>
                <p className="text-sm text-purple-200">Staff Profile</p>
                <h2 className="mt-1 text-xl font-bold">
                  {viewStaff.name}
                </h2>
              </div>

              <button
                onClick={() => setViewStaff(null)}
                className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold ${getAvatarColor(viewStaff.name)}`}>
                  {getInitials(viewStaff.name)}
                </div>

                <div>
                  <p className="font-bold text-gray-800">
                    {viewStaff.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {viewStaff.staffCode}
                  </p>
                  <div className="mt-2">
                    <StatusBadge
                      status={viewStaff.isActive ? "Active" : "Inactive"}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t border-gray-100 pt-5">
                <ProfileInfo icon={<Mail size={17} />} label="Email" value={viewStaff.email} />
                <ProfileInfo icon={<Phone size={17} />} label="Phone" value={viewStaff.phone || "Not provided"} />
                <ProfileInfo icon={<Building2 size={17} />} label="Department" value={viewStaff.department?.name || "—"} />
                <ProfileInfo icon={<Briefcase size={17} />} label="Designation" value={viewStaff.designation} />
                <ProfileInfo icon={<Users size={17} />} label="Role" value={viewStaff.staffRole} />
                <ProfileInfo icon={<Clock3 size={17} />} label="Joining Date" value={formatDate(viewStaff.joinedDate)} />
              </div>

              <button
                onClick={() => {
                  setViewStaff(null);
                  openEditModal(viewStaff);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#280A47] py-3 text-sm font-semibold text-white transition hover:bg-[#42136E]"
              >
                <Pencil size={16} />
                Edit Staff Details
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .form-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 11px 13px;
          font-size: 14px;
          color: #374151;
          outline: none;
          background: white;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .form-input:focus {
          border-color: #a78bfa;
          box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.15);
        }

        .form-input::placeholder {
          color: #9ca3af;
        }

        .form-input:disabled {
          background: #f3f4f6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

function StatCard({ title, value, icon, color, subtitle }) {
  const styles = {
    purple: "bg-purple-50 text-purple-700",
    green: "bg-emerald-50 text-emerald-700",
    orange: "bg-orange-50 text-orange-700",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-[#280A47]">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

function FilterSelect({ value, onChange, options }) {
  return (
    <div className="relative">
      <Filter
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-9 text-sm text-gray-600 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === "Active";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {status}
    </span>
  );
}

function ActionButton({ children, title, onClick }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="rounded-lg p-2 text-gray-400 transition hover:bg-purple-50 hover:text-[#6B21A8]"
    >
      {children}
    </button>
  );
}

function FormField({ label, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function ProfileInfo({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-purple-600">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="mt-0.5 break-words text-sm font-medium text-gray-700">
          {value}
        </p>
      </div>
    </div>
  );
}
