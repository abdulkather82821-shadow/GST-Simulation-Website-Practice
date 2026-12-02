"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Settings,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { GST_MODULES } from "@/lib/gst-data";

interface PortalShellProps {
  children: React.ReactNode;
  completedModuleIds?: number[];
  pageTitle?: string;
}

const CATEGORIES: {
  label: string;
  key: (typeof GST_MODULES)[number]["category"];
}[] = [
  { label: "Registration & Classification", key: "Registration & Classification" },
  { label: "Valuation & ITC", key: "Valuation & ITC" },
  { label: "Invoicing & Logistics", key: "Invoicing & Logistics" },
  { label: "Returns & Assessments", key: "Returns & Assessments" },
  { label: "Governance & Compliance", key: "Governance & Compliance" },
];

export default function PortalShell({
  children,
  completedModuleIds = [],
  pageTitle,
}: PortalShellProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [fontScale, setFontScale] = useState<"sm" | "md" | "lg">("md");

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F3F7FC] text-slate-900 ${
        fontScale === "sm" ? "text-[13px]" : fontScale === "lg" ? "text-[16px]" : ""
      }`}
    >
      {/* Permanent Educational Warning Banner */}
      <div className="bg-amber-400 text-[#0B1E3D] border-b-2 border-amber-600 px-3 py-1.5 text-center text-[11px] sm:text-xs font-bold tracking-wide flex items-center justify-center gap-2 no-print">
        <AlertTriangle className="w-4 h-4 shrink-0 text-red-700" />
        <span>
          THIS IS AN EDUCATIONAL SIMULATION PORTAL. NOT AN OFFICIAL GOVERNMENT GST WEBSITE. NO REAL GST REGISTRATION, PAYMENT, RETURN FILING OR E-WAY BILL GENERATION IS PERFORMED.
        </span>
      </div>

      {/* Top Accessibility & Utility Strip (gst.gov.in style) */}
      <div className="bg-[#07152B] text-sky-100/90 text-[11px] border-b border-blue-950 no-print">
        <div className="max-w-[1440px] mx-auto px-4 py-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <a href="#main-content" className="hover:text-white underline">
              Skip to Main Content
            </a>
            <span className="text-blue-400">|</span>
            <span>Educational Practice Mode (Inspired by GST Portal)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sky-200/80 hidden sm:inline">Text Size:</span>
            <button
              type="button"
              onClick={() => setFontScale("sm")}
              className={`px-1.5 py-0.5 rounded cursor-pointer ${fontScale === "sm" ? "bg-blue-700 text-white" : "hover:bg-blue-900"}`}
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale("md")}
              className={`px-1.5 py-0.5 rounded cursor-pointer ${fontScale === "md" ? "bg-blue-700 text-white" : "hover:bg-blue-900"}`}
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontScale("lg")}
              className={`px-1.5 py-0.5 rounded cursor-pointer ${fontScale === "lg" ? "bg-blue-700 text-white" : "hover:bg-blue-900"}`}
            >
              A+
            </button>
          </div>
        </div>
      </div>

      {/* Print-only banner */}
      <div className="hidden print:block border-b-2 border-red-700 bg-red-50 text-red-800 text-center text-xs font-bold py-1">
        EDUCATIONAL SAMPLE – NOT VALID FOR ACTUAL GST FILING | GST SIMULATION PORTAL
      </div>

      {/* Main Dark Navy GST Portal Header */}
      <header className="bg-[#0B1E3D] text-white shadow-md no-print">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded bg-[#132B54] hover:bg-blue-900 border border-blue-800"
              aria-label="Toggle module navigation"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-blue-500 to-sky-300 text-[#0B1E3D] flex flex-col items-center justify-center font-extrabold shadow border border-blue-200">
                <span className="text-xs leading-none">GST</span>
                <span className="text-[9px] tracking-tighter leading-none mt-0.5">SIM EDU</span>
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold tracking-wide leading-tight group-hover:text-sky-200 transition-colors">
                  GST SIMULATION PORTAL
                </h1>
                <p className="text-xs text-sky-200/90 font-medium">
                  Goods and Services Tax · Educational GST Practical Training Environment
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs bg-[#132B54] hover:bg-blue-900 border border-blue-700/70 px-3 py-1.5 rounded font-medium transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>

            {user ? (
              <div className="flex items-center gap-2 bg-[#132B54] border border-blue-800/80 rounded-lg px-3 py-1.5">
                <Link
                  href="/profile"
                  title="Edit Profile & Password Settings"
                  className="flex items-center gap-2 hover:text-amber-300 transition-colors"
                >
                  <UserCircle2 className="w-5 h-5 text-sky-300 shrink-0" />
                  <div className="text-left leading-tight hidden sm:block">
                    <div className="text-xs font-semibold text-white">{user.full_name}</div>
                    <div className="text-[10px] text-sky-200">
                      {user.role === "admin"
                        ? "Portal Administrator"
                        : user.role === "teacher"
                        ? "Faculty / Teacher"
                        : `${user.register_number} · ${user.course}`}
                    </div>
                  </div>
                  <Settings className="w-3.5 h-3.5 text-sky-200" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-1 inline-flex items-center gap-1 bg-red-600/90 hover:bg-red-700 text-white text-xs px-2.5 py-1 rounded font-medium cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login?mode=register"
                  className="hidden sm:inline-flex items-center bg-[#132B54] hover:bg-blue-900 border border-blue-700 text-white font-semibold text-xs px-3 py-2 rounded"
                >
                  REGISTER
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#0B1E3D] font-bold text-xs px-4 py-2 rounded cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  LOGIN
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Classic GST Portal Blue Navigation Bar (#1A4E8A) */}
        <nav className="bg-[#1A4E8A] border-t border-blue-800 relative">
          <div className="max-w-[1440px] mx-auto px-4 flex items-center gap-0.5 overflow-x-auto">
            <Link
              href="/"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Home
            </Link>

            {/* Services Dropdown Trigger (gst.gov.in style) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                className={`flex items-center gap-1 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  pathname.startsWith("/gst-filing") || pathname.startsWith("/modules")
                    ? "border-amber-400 text-white bg-[#133A68]"
                    : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
                }`}
              >
                Services <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <Link
              href="/gst-filing"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/gst-filing"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              Returns &amp; Challan (GSTR-1/3B)
            </Link>

            <Link
              href="/theory"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/theory"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Study Theory
            </Link>

            <Link
              href="/practical-lab"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/practical-lab"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              Practical Lab
            </Link>

            <Link
              href="/assessments"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/assessments"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              <Award className="w-4 h-4" />
              Assessments
            </Link>

            <Link
              href="/reports"
              className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                pathname === "/reports"
                  ? "border-amber-400 text-white bg-[#133A68]"
                  : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
              }`}
            >
              <FileText className="w-4 h-4" />
              Downloads / PDFs
            </Link>

            {user && (
              <Link
                href="/profile"
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  pathname === "/profile"
                    ? "border-amber-400 text-white bg-[#133A68]"
                    : "border-transparent text-sky-100 hover:text-white hover:bg-[#164275]"
                }`}
              >
                <Settings className="w-4 h-4" />
                Profile Settings
              </Link>
            )}

            {user?.role === "admin" ? (
              <div className="ml-auto flex items-center gap-1">
                <Link
                  href="/admin"
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 ${
                    pathname === "/admin"
                      ? "border-amber-400 text-white bg-[#133A68]"
                      : "border-transparent text-amber-200 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                </Link>
                <Link
                  href="/teacher"
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 ${
                    pathname === "/teacher"
                      ? "border-amber-400 text-white bg-[#133A68]"
                      : "border-transparent text-sky-100 hover:text-white"
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  Teacher Dashboard
                </Link>
              </div>
            ) : user?.role === "teacher" ? (
              <Link
                href="/teacher"
                className={`ml-auto flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 ${
                  pathname === "/teacher"
                    ? "border-amber-400 text-white bg-[#133A68]"
                    : "border-transparent text-amber-200 hover:text-white"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Teacher Dashboard
              </Link>
            ) : (
              <div className="ml-auto flex items-center gap-1">
                <Link
                  href="/admin"
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs whitespace-nowrap border-b-2 ${
                    pathname === "/admin"
                      ? "border-amber-400 text-white bg-[#133A68]"
                      : "border-transparent text-amber-200 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Login
                </Link>
                <Link
                  href="/login?role=teacher"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs text-sky-100 hover:text-white whitespace-nowrap"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Faculty Login
                </Link>
              </div>
            )}
          </div>

          {/* GST Portal Services Mega-Dropdown */}
          {servicesOpen && (
            <div className="bg-white text-slate-900 border-b-2 border-[#1A4E8A] shadow-xl z-50">
              <div className="max-w-[1440px] mx-auto px-4 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
                <div>
                  <div className="font-bold text-[#1A4E8A] uppercase mb-1.5 border-b border-blue-100 pb-1">
                    Registration
                  </div>
                  <ul className="space-y-1">
                    <li><Link href="/modules/1" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">New Registration (REG-01)</Link></li>
                    <li><Link href="/modules/1" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Track ARN / Application Status</Link></li>
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-[#1A4E8A] uppercase mb-1.5 border-b border-blue-100 pb-1">
                    Ledgers &amp; Payments
                  </div>
                  <ul className="space-y-1">
                    <li><Link href="/gst-filing?tab=challan" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Create Challan (PMT-06)</Link></li>
                    <li><Link href="/modules/9" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Electronic Credit Ledger (ITC)</Link></li>
                    <li><Link href="/modules/7" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Purchase Register &amp; GSTR-2B</Link></li>
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-[#1A4E8A] uppercase mb-1.5 border-b border-blue-100 pb-1">
                    Returns &amp; Refunds
                  </div>
                  <ul className="space-y-1">
                    <li><Link href="/gst-filing" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Returns Dashboard (GSTR-1/3B)</Link></li>
                    <li><Link href="/modules/15" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">GSTR-9 Annual Reconciliation</Link></li>
                    <li><Link href="/modules/19" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Application for Refund (RFD-01)</Link></li>
                  </ul>
                </div>
                <div>
                  <div className="font-bold text-[#1A4E8A] uppercase mb-1.5 border-b border-blue-100 pb-1">
                    User Services &amp; e-Way Bill
                  </div>
                  <ul className="space-y-1">
                    <li><Link href="/modules/10" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Tax Invoice / Bill of Supply</Link></li>
                    <li><Link href="/modules/11" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">Debit &amp; Credit Notes</Link></li>
                    <li><Link href="/modules/13" onClick={() => setServicesOpen(false)} className="hover:text-blue-700 hover:underline">e-Way Bill Portal (EWB-01)</Link></li>
                  </ul>
                </div>
                <div className="flex flex-col justify-between bg-[#F3F7FC] p-3 rounded border border-blue-100">
                  <div>
                    <div className="font-bold text-[#0B1E3D]">Practice Warning</div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Simulated portal services for classroom practice only.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setServicesOpen(false)}
                    className="mt-2 text-right text-blue-700 font-bold hover:underline cursor-pointer"
                  >
                    Close Menu ✕
                  </button>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Main Content Layout with Collapsible Sidebar */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex relative">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "fixed inset-y-0 left-0 z-40 block" : "hidden"
          } lg:block lg:static w-72 shrink-0 bg-white border-r border-slate-200 shadow-sm overflow-y-auto max-h-[calc(100vh-110px)] lg:sticky lg:top-0 no-print`}
        >
          <div className="p-3 bg-[#EBF2FA] border-b border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#0B1E3D] font-bold text-xs uppercase tracking-wider">
              <FileSpreadsheet className="w-4 h-4 text-blue-700" />
              20 GST Learning Modules
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-2.5 space-y-4">
            {CATEGORIES.map((cat) => {
              const mods = GST_MODULES.filter((m) => m.category === cat.key);
              return (
                <div key={cat.key}>
                  <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {cat.label}
                  </div>
                  <div className="space-y-0.5 mt-1">
                    {mods.map((m) => {
                      const href = `/modules/${m.id}`;
                      const isActive = pathname === href;
                      const done = completedModuleIds.includes(m.id);
                      return (
                        <Link
                          key={m.id}
                          href={href}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs transition-colors ${
                            isActive
                              ? "bg-[#0B1E3D] text-white font-semibold"
                              : "text-slate-700 hover:bg-[#EBF2FA] hover:text-[#0B1E3D]"
                          }`}
                        >
                          <span className="truncate">
                            <span className="font-mono opacity-75 mr-1">
                              {String(m.id).padStart(2, "0")}.
                            </span>
                            {m.shortTitle}
                          </span>
                          {done && (
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isActive ? "text-emerald-300" : "text-emerald-600"
                              }`}
                            />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden no-print"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Primary Workspace */}
        <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6 print-full">
          {pageTitle && (
            <div className="mb-4 pb-3 border-b border-blue-200/80 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#0B1E3D]">{pageTitle}</h2>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded bg-blue-100 text-blue-900 border border-blue-200">
                Educational GST Portal Simulation
              </span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-[#0B1E3D] text-sky-100/80 text-xs py-4 px-4 border-t border-blue-900 no-print">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>GST SIMULATION PORTAL</strong> · Educational GST Practical Training Environment for B.Com, M.Com, CA &amp; CMA Students
          </div>
          <div className="text-amber-300 font-semibold text-center sm:text-right">
            Not affiliated with GSTN / CBIC / Government of India · Strictly for Classroom Simulation
          </div>
        </div>
      </footer>
    </div>
  );
}
