
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  BookOpen,
  Search,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

import { getPrograms, getStudents } from "@/lib/api";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const [programResponse, studentResponse] = await Promise.all([
        getPrograms(),
        getStudents(),
      ]);

      const programs = programResponse?.data || [];
      const students = studentResponse?.data || [];

      const departmentMap = new Map();

      // Collect departments from programs
      programs.forEach((program) => {
        const department = program.department;

        if (!department) return;

        const key = String(department.id || department.name);

        if (!departmentMap.has(key)) {
          departmentMap.set(key, {
            id: department.id,
            name: department.name,
            code: department.code || "",
            description: department.description || "",
            programCount: 0,
            studentCount: 0,
            programs: [],
          });
        }

        const current = departmentMap.get(key);

        current.programCount += 1;
        current.programs.push(program.name);
      });

      // Count students by department
      students.forEach((student) => {
        const department = student.program?.department;

        if (!department) return;

        const key = String(department.id || department.name);

        if (!departmentMap.has(key)) {
          departmentMap.set(key, {
            id: department.id,
            name: department.name,
            code: department.code || "",
            description: department.description || "",
            programCount: 0,
            studentCount: 0,
            programs: [],
          });
        }

        departmentMap.get(key).studentCount += 1;
      });

      const result = Array.from(departmentMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      );

      setDepartments(result);
    } catch (err) {
      setError(err.message || "Unable to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const filteredDepartments = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return departments;

    return departments.filter((department) => {
      return (
        department.name.toLowerCase().includes(term) ||
        department.code.toLowerCase().includes(term)
      );
    });
  }, [departments, search]);

  const totalStudents = departments.reduce(
    (sum, department) => sum + department.studentCount,
    0
  );

  const totalPrograms = departments.reduce(
    (sum, department) => sum + department.programCount,
    0
  );

  const departmentColors = [
    {
      background: "bg-[#F1EAF7]",
      color: "text-[#70439A]",
      border: "border-[#E8DDF0]",
    },
    {
      background: "bg-[#FBF2DF]",
      color: "text-[#A87925]",
      border: "border-[#F1E6CB]",
    },
    {
      background: "bg-[#EDF5EF]",
      color: "text-[#527A5B]",
      border: "border-[#DCEBDD]",
    },
    {
      background: "bg-[#EDF3F8]",
      color: "text-[#47799A]",
      border: "border-[#DCE8F1]",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F6FB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">

        {/* Page Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#70439A]">
              <Building2 size={16} />
              Academic Management
              <ChevronRight size={14} />
              Departments
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#280A47] sm:text-4xl">
              Departments
            </h1>

            <p className="mt-2 text-sm text-[#89818E]">
              View academic departments, programs and student enrolments.
            </p>
          </div>

          <button
            onClick={loadDepartments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DDF0] bg-white px-5 py-3 text-sm font-bold text-[#70439A] shadow-sm transition hover:bg-[#F5EFFA] disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </section>

        {/* Summary Cards */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Departments
              </p>
              <span className="rounded-xl bg-[#F1EAF7] p-3 text-[#70439A]">
                <Building2 size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : departments.length}
            </h2>
          </div>

          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Programs
              </p>
              <span className="rounded-xl bg-[#FBF2DF] p-3 text-[#A87925]">
                <BookOpen size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : totalPrograms}
            </h2>
          </div>

          <div className="rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[#89818E]">
                Total Students
              </p>
              <span className="rounded-xl bg-[#EDF5EF] p-3 text-[#527A5B]">
                <Users size={21} />
              </span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold text-[#280A47]">
              {loading ? "—" : totalStudents}
            </h2>
          </div>

        </section>

        {/* Search */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#280A47]">
              Academic Departments
            </h2>
            <p className="mt-1 text-sm text-[#89818E]">
              {filteredDepartments.length} departments found
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A49AA9]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search departments..."
              className="h-12 w-full rounded-xl border border-[#EAE4D9] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#70439A] focus:ring-2 focus:ring-[#70439A]/10"
            />
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Unable to load departments</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Department Cards */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-[22px] border border-[#EEE9F3] bg-white"
              />
            ))}
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-[#DED6E8] bg-white px-6 py-16 text-center">
            <Building2
              size={35}
              className="mx-auto text-[#A99BB5]"
            />
            <h3 className="mt-4 text-lg font-bold text-[#280A47]">
              No departments found
            </h3>
            <p className="mt-2 text-sm text-[#89818E]">
              {search
                ? "Try another search term."
                : "Departments will appear here when they are linked to academic programs or students."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredDepartments.map((department, index) => {
              const tone = departmentColors[index % departmentColors.length];

              return (
                <article
                  key={department.id || department.name}
                  className="group rounded-[22px] border border-[#EAE4D9] bg-white p-6 shadow-[0_5px_20px_rgba(40,10,71,0.025)] transition duration-300 hover:-translate-y-1 hover:border-[#D8C8E5] hover:shadow-[0_14px_35px_rgba(40,10,71,0.08)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone.background} ${tone.color}`}
                    >
                      <Building2 size={25} />
                    </span>

                    <span className="rounded-full bg-[#F7F4F8] px-3 py-1.5 text-xs font-bold text-[#89818E]">
                      {department.code || "Department"}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold tracking-tight text-[#342C38]">
                    {department.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#89818E]">
                    {department.description ||
                      "Academic department and its associated programs."}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className={`rounded-xl border ${tone.border} ${tone.background} p-3`}>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#777080]">
                        <BookOpen size={14} />
                        Programs
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-[#342C38]">
                        {department.programCount}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#DCEBDD] bg-[#EDF5EF] p-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#777080]">
                        <Users size={14} />
                        Students
                      </div>
                      <p className="mt-2 text-2xl font-extrabold text-[#342C38]">
                        {department.studentCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#F0ECE5] pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#A49AA9]">
                      Associated Programs
                    </p>

                    {department.programs.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {department.programs.slice(0, 3).map((program, i) => (
                          <span
                            key={`${program}-${i}`}
                            className="rounded-lg bg-[#F7F4F8] px-2.5 py-1.5 text-xs font-semibold text-[#70439A]"
                          >
                            {program}
                          </span>
                        ))}

                        {department.programs.length > 3 && (
                          <span className="rounded-lg bg-[#F7F4F8] px-2.5 py-1.5 text-xs font-semibold text-[#89818E]">
                            +{department.programs.length - 3} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-[#A49AA9]">
                        No programs linked
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/departments/${encodeURIComponent(department.id)}`}
                    style={{ color: "#FFFFFF" }}
                    className="!text-white mt-6 flex items-center justify-between rounded-xl bg-[#280A47] px-4 py-3 text-sm font-bold transition hover:bg-[#42146D]"
                  >
                    <span className="flex items-center gap-2 !text-white">
                      <Building2 size={17} className="!text-white" />
                      <span className="!text-white">View Department</span>
                    </span>
                    <ArrowUpRight size={17} className="!text-white" />
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE4D9] pt-5 text-xs text-[#89818E]">
          <span>PI-NC Student Information System</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-bold text-[#70439A] hover:text-[#280A47]"
          >
            Back to Dashboard
            <ArrowUpRight size={13} />
          </Link>
        </footer>

      </div>
    </main>
  );
}
