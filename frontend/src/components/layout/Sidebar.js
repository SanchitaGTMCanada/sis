
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BookOpen,
  CalendarDays,
  Wallet,
  UserRoundCog,
  FileText,
  BarChart3,
  Settings,
  Building2,
  GraduationCap,
  X,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

const workspaceItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    label: "Students",
    icon: Users,
    href: "/students",
  },
  {
    label: "Admissions",
    icon: ClipboardList,
    href: "/admissions",
  },
];

const academicItems = [
  {
    label: "Programs",
    icon: BookOpen,
    href: "/programs",
  },
  {
    label: "Departments",
    icon: Building2,
    href: "/departments",
  },
  {
    label: "Course Registration",
    icon: ClipboardList,
    href: "/registration",
  },
  {
    label: "Timetable",
    icon: CalendarDays,
    href: "/timetable",
  },
  {
    label: "Academic Records",
    icon: FileText,
    href: "/academic-records",
  },
];

const practicumItems = [
  {
    label: "Practicum & Completion",
    icon: GraduationCap,
    href: "/practicum",
  },
];

const administrationItems = [
  {
    label: "Finance",
    icon: Wallet,
  },
  {
    label: "Staff Management",
    icon: UserRoundCog,
    href: "/staff",
  },
  {
    label: "Faculty",
    icon: GraduationCap,
    href: "/faculty",
  },
  {
    label: "Reports & Analytics",
    icon: BarChart3,
    href: "/reports",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

const LABEL_STYLE = {
  fontSize: "14px",
  lineHeight: "20px",
  fontWeight: 500,
};

export default function Sidebar({
  open = false,
  onClose = () => {},
}) {
  const pathname = usePathname();

  const [mounted, setMounted] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Check active route
  const isActive = (item) => {
    if (!mounted || !item.href) return false;

    if (item.href === "/") {
      return pathname === "/";
    }

    return (
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`)
    );
  };

  // Check whether an academic route is active
  const isAcademicActive =
    mounted &&
    academicItems.some((item) => {
      if (!item.href) return false;

      return (
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
      );
    });

  // Automatically expand Academic Management on its pages
  useEffect(() => {
    if (isAcademicActive) {
      setAcademicOpen(true);
    }
  }, [isAcademicActive]);

  // Reusable navigation item
  const renderNavigationItem = (item) => {
    const Icon = item.icon;
    const active = isActive(item);

    const className = `
      group relative flex h-[44px] w-full items-center gap-3
      rounded-lg px-3 text-left
      transition-all duration-200
      ${
        active
          ? "bg-[#FAB23D] text-[#280047] shadow-sm"
          : "text-white/75 hover:bg-white/10 hover:text-white"
      }
    `;

    const content = (
      <>
        {active && (
          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#BF1829]" />
        )}

        <Icon
          size={18}
          strokeWidth={1.8}
          className={`shrink-0 transition-colors ${
            active
              ? "text-[#280047]"
              : "text-[#FAB23D] group-hover:text-[#FFC65C]"
          }`}
        />

        <span
          className="min-w-0 flex-1 truncate"
          style={LABEL_STYLE}
        >
          {item.label}
        </span>

        {item.count !== undefined && (
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
            {item.count}
          </span>
        )}

        {active && (
          <ChevronRight
            size={15}
            className="shrink-0 text-[#280047]"
          />
        )}
      </>
    );

    if (item.href) {
      return (
        <Link
          key={item.label}
          href={item.href}
          onClick={onClose}
          className={className}
          aria-current={active ? "page" : undefined}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={item.label}
        type="button"
        onClick={onClose}
        className={className}
        title={`${item.label} - Coming soon`}
      >
        {content}
      </button>
    );
  };

  // Academic submenu item
  const renderAcademicItem = (item) => {
    const Icon = item.icon;
    const active = isActive(item);

    const className = `
      group relative flex h-[44px] w-full items-center gap-3
      rounded-lg px-3 text-left
      transition-all duration-200
      ${
        active
          ? "bg-[#FAB23D] text-[#280047] shadow-sm"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      }
    `;

    return (
      <Link
        key={item.label}
        href={item.href}
        onClick={onClose}
        className={className}
        aria-current={active ? "page" : undefined}
      >
        {active && (
          <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#BF1829]" />
        )}

        <Icon
          size={18}
          strokeWidth={1.8}
          className={`shrink-0 ${
            active
              ? "text-[#280047]"
              : "text-[#FAB23D] group-hover:text-[#FFC65C]"
          }`}
        />

        <span
          className="min-w-0 flex-1 truncate"
          style={LABEL_STYLE}
        >
          {item.label}
        </span>

        {active && (
          <ChevronRight
            size={15}
            className="shrink-0 text-[#280047]"
          />
        )}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-[250px] flex-col
          overflow-hidden bg-[#280047] text-white
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Branding */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-3 py-2">
          <Link
            href="/"
            onClick={onClose}
            className="flex h-full min-w-0 flex-1 items-center"
          >
            <div className="w-full rounded-lg bg-white px-3 py-3 shadow-sm">
              <img
                src="/pinc.png"
                alt="Polytechnic Institute of Northern Canada"
                className="h-9 w-full object-contain object-left"
              />
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="ml-3 rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-navigation min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5">

          {/* Workspace */}
          <div className="mb-6">
            <p className="mb-2 px-3 text-[9px] font-bold tracking-[1.7px] text-[#FAB23D]/80">
              WORKSPACE
            </p>

            <div className="space-y-1">
              {workspaceItems.map(renderNavigationItem)}
            </div>
          </div>

          {/* Academic Management */}
          <div className="mb-6">
            <p className="mb-2 px-3 text-[9px] font-bold tracking-[1.7px] text-[#FAB23D]/80">
              ACADEMIC MANAGEMENT
            </p>

            <button
              type="button"
              onClick={() =>
                setAcademicOpen((previous) => !previous)
              }
              aria-expanded={academicOpen}
              className={`
                group flex h-[44px] w-full items-center gap-3
                rounded-lg px-3 text-left
                transition-all duration-200
                ${
                  isAcademicActive
                    ? "bg-white/15 text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }
              `}
            >
              <BookOpen
                size={18}
                strokeWidth={1.8}
                className={
                  isAcademicActive
                    ? "text-[#FAB23D]"
                    : "text-[#FAB23D] group-hover:text-[#FFC65C]"
                }
              />

              <span
                className="min-w-0 flex-1 truncate"
                style={LABEL_STYLE}
              >
                Academic Management
              </span>

              {academicOpen ? (
                <ChevronDown
                  size={15}
                  className="shrink-0 text-[#FAB23D]"
                />
              ) : (
                <ChevronRight
                  size={15}
                  className="shrink-0 text-[#FAB23D]"
                />
              )}
            </button>

            {/* Academic submenu */}
            <div
              className={`
                grid transition-all duration-300 ease-in-out
                ${
                  academicOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }
              `}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="ml-4 mt-2 space-y-1 border-l border-[#FAB23D]/30 pl-2">
                  {academicItems.map(renderAcademicItem)}
                </div>
              </div>
            </div>
          </div>

          {/* Practicum & Completion - separate module */}
          <div className="mb-6">
            <p className="mb-2 px-3 text-[9px] font-bold tracking-[1.7px] text-[#FAB23D]/80">
              PRACTICUM & COMPLETION
            </p>

            <div className="space-y-1">
              {practicumItems.map(renderNavigationItem)}
            </div>
          </div>

          {/* Administration */}
          <div className="mb-6">
            <p className="mb-2 px-3 text-[9px] font-bold tracking-[1.7px] text-[#FAB23D]/80">
              ADMINISTRATION
            </p>

            <div className="space-y-1">
              {administrationItems.map(renderNavigationItem)}
            </div>
          </div>
        </nav>

        {/* Bottom Profile */}
        <div className="shrink-0 border-t border-white/10 bg-[#1C0035] p-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#FAB23D]/20 bg-white/[0.06] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAB23D] text-sm font-bold text-[#280047]">
              A
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-white">
                PI-NC Administration
              </p>

              <p className="mt-1 text-[9px] text-white/55">
                Management Portal
              </p>
            </div>

            <Settings
              size={15}
              className="shrink-0 text-[#FAB23D]"
            />
          </div>
        </div>
      </aside>
    </>
  );
}
