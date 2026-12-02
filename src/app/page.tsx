"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  FileCheck2,
  FileText,
  GraduationCap,
  Landmark,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Truck,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";
import { GST_MODULES } from "@/lib/gst-data";
import { formatINR } from "@/lib/gst-engine";
import StudyTheoryBrowser from "@/components/StudyTheoryBrowser";
import {
  downloadCompleteWorkbookPdf,
  downloadStudentPerformancePdf,
} from "@/lib/pdf-generator";

interface DashboardData {
  stats: {
    totalExercises: number;
    completedExercises: number;
    pendingExercises: number;
    earnedMarks: number;
    possibleMaxMarks: number;
    completedMaxMarks: number;
    overallPercent: number;
    attemptedAccuracy: number;
    grade: string;
    registrationsCount: number;
    invoicesCount: number;
    ewaybillsCount: number;
  };
  submissions: {
    module_id: number;
    score: number;
    max_marks: number;
    is_passed: number;
    submitted_at: string;
  }[];
  assessments: {
    id: number;
    level: string;
    score: number;
    max_marks: number;
    percentage: number;
    grade: string;
    submitted_at: string;
  }[];
  activities: {
    id: number;
    module_id: number | null;
    action: string;
    details: string;
    created_at: string;
  }[];
  assignments: {
    id: number;
    title: string;
    module_id: number;
    max_marks: number;
    due_date: string;
    instructions: string;
  }[];
}

interface LedgerInfo {
  sample_gstin: string;
  trade_name: string;
  cash_igst: number;
  cash_cgst: number;
  cash_sgst: number;
  credit_igst: number;
  credit_cgst: number;
  credit_sgst: number;
}

export default function HomePage() {
  const { user, loading, loginWithCredentials } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [ledger, setLedger] = useState<LedgerInfo | null>(null);
  const [homeMode, setHomeMode] = useState<"PRACTICE" | "THEORY">("PRACTICE");
  const [demoBusy, setDemoBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      setData(null);
      setLedger(null);
      return;
    }
    apiFetch<DashboardData>("/api/dashboard")
      .then((d) => setData(d))
      .catch(() => {});
    apiFetch<{ ledger: LedgerInfo }>("/api/portal/returns")
      .then((d) => setLedger(d.ledger))
      .catch(() => {});
  }, [user]);

  const completedModuleIds = data?.submissions.map((s) => s.module_id) || [];
  const progressPct = data
    ? Math.round((data.stats.completedExercises / data.stats.totalExercises) * 100)
    : 0;

  const handleDemoLogin = async (u: string, p: string) => {
    setDemoBusy(true);
    try {
      await loginWithCredentials(u, p);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleDownloadReport = () => {
    if (!user || !data) return;
    downloadStudentPerformancePdf({
      fullName: user.full_name,
      registerNumber: user.register_number,
      collegeName: user.college_name,
      course: user.course,
      semester: user.semester,
      completedExercises: data.stats.completedExercises,
      totalExercises: data.stats.totalExercises,
      earnedMarks: data.stats.earnedMarks,
      possibleMaxMarks: data.stats.possibleMaxMarks,
      accuracyPercent: data.stats.attemptedAccuracy,
      grade: data.stats.grade,
      submissions: data.submissions.map((s) => ({
        moduleId: s.module_id,
        moduleTitle: GST_MODULES.find((m) => m.id === s.module_id)?.shortTitle || `Module ${s.module_id}`,
        score: s.score,
        maxMarks: s.max_marks,
        submittedAt: s.submitted_at,
      })),
      assessments: data.assessments,
    });
  };

  const quickPortalTiles = [
    { label: "RETURN DASHBOARD", sub: "File GSTR-1 & GSTR-3B", href: "/gst-filing", icon: FileCheck2, color: "bg-[#1A4E8A]" },
    { label: "CREATE CHALLAN", sub: "Form GST PMT-06", href: "/gst-filing?tab=challan", icon: CreditCard, color: "bg-[#0B1E3D]" },
    { label: "NEW REGISTRATION", sub: "Form GST REG-01", href: "/modules/1", icon: ShieldCheck, color: "bg-[#1A4E8A]" },
    { label: "TAX INVOICE", sub: "Generate Invoice / BoS", href: "/modules/10", icon: Receipt, color: "bg-[#0B1E3D]" },
    { label: "CREDIT LEDGER (ITC)", sub: "Rule 88A & Purchase Reg", href: "/modules/9", icon: Landmark, color: "bg-[#1A4E8A]" },
    { label: "E-WAY BILL PORTAL", sub: "Generate / Amend EWB-01", href: "/modules/13", icon: Truck, color: "bg-[#0B1E3D]" },
  ];

  return (
    <PortalShell
      completedModuleIds={completedModuleIds}
      pageTitle={user ? `Taxpayer & Student Portal — ${user.full_name}` : "GST Simulation Portal — Practice & Theory"}
    >
      {/* Top Dual-Mode Switcher (Study Theory vs Practice Website) */}
      <div className="bg-white border border-blue-200 rounded-lg p-3 mb-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="text-xs text-slate-700">
          <strong className="text-[#0B1E3D]">Learning &amp; Practice Mode:</strong> Switch between studying GST Law Theory and practising on the GST Portal simulation.
        </div>
        <div className="flex rounded-lg overflow-hidden border border-[#1A4E8A]">
          <button
            type="button"
            onClick={() => setHomeMode("PRACTICE")}
            className={`px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              homeMode === "PRACTICE" ? "bg-[#1A4E8A] text-white" : "bg-white text-[#1A4E8A] hover:bg-blue-50"
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" /> Practice Website (GST Portal)
          </button>
          <button
            type="button"
            onClick={() => setHomeMode("THEORY")}
            className={`px-4 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              homeMode === "THEORY" ? "bg-[#1A4E8A] text-white" : "bg-white text-[#1A4E8A] hover:bg-blue-50"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Study GST Theory (20 Chapters)
          </button>
        </div>
      </div>

      {homeMode === "THEORY" ? (
        <StudyTheoryBrowser />
      ) : (
        <div className="space-y-6">
          {/* Guest Hero Banner if not logged in */}
          {!loading && !user && (
            <div className="bg-gradient-to-r from-[#0B1E3D] to-[#1A4E8A] text-white rounded-lg p-5 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-[#0B1E3D] px-2.5 py-0.5 rounded">
                    <ShieldCheck className="w-3.5 h-3.5" /> Official-Style Practice Portal (Educational Simulation)
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold">
                    Practice Real GST Portal Workflows Safely
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                    Experience filing GSTR-1 &amp; GSTR-3B returns, generating PMT-06 challans, maintaining Electronic Cash &amp; Credit Ledgers, REG-01 registration, Tax Invoices, E-Way Bills, and solving 20 evaluated practical problems.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={demoBusy}
                    onClick={() => handleDemoLogin("student1", "pass123")}
                    className="bg-amber-400 hover:bg-amber-300 text-[#0B1E3D] font-bold text-xs px-4 py-2.5 rounded shadow cursor-pointer"
                  >
                    {demoBusy ? "Signing In..." : "Demo Taxpayer / Student Login (student1)"}
                  </button>
                  <button
                    type="button"
                    disabled={demoBusy}
                    onClick={() => handleDemoLogin("teacher1", "teach123")}
                    className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-semibold text-xs px-4 py-2 rounded cursor-pointer"
                  >
                    Demo Faculty / Teacher Login (teacher1)
                  </button>
                  <Link
                    href="/login"
                    className="text-center text-xs text-sky-200 hover:text-white underline pt-1"
                  >
                    Open Full Login (with Theory Below Login) →
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Authentic gst.gov.in Post-Login Taxpayer Ledger & Quick Actions */}
          {user && ledger && (
            <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-[#1A4E8A] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-sky-200">Taxpayer Profile (Simulated):</span>{" "}
                  <strong>{ledger.trade_name}</strong> ·{" "}
                  <span className="font-mono bg-[#0B1E3D] px-2 py-0.5 rounded">
                    GSTIN: {ledger.sample_gstin}
                  </span>
                </div>
                <div className="text-sky-100">FY 2026-27 · Return Preference: Monthly</div>
              </div>

              {/* 3 Authentic GST Portal Ledger Boxes */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-xs">
                <div className="p-3.5">
                  <div className="font-bold text-[#1A4E8A] uppercase text-[11px]">
                    Electronic Liability Register
                  </div>
                  <div className="text-lg font-bold text-emerald-700 mt-1">₹0.00</div>
                  <div className="text-[11px] text-slate-500">No pending demand orders</div>
                </div>
                <div className="p-3.5 bg-[#F3F7FC]/60">
                  <div className="font-bold text-[#1A4E8A] uppercase text-[11px]">
                    Electronic Cash Ledger Balance
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-1 font-semibold text-slate-800">
                    <div>IGST: {formatINR(ledger.cash_igst)}</div>
                    <div>CGST: {formatINR(ledger.cash_cgst)}</div>
                    <div>SGST: {formatINR(ledger.cash_sgst)}</div>
                  </div>
                </div>
                <div className="p-3.5 bg-[#F3F7FC]/60">
                  <div className="font-bold text-[#1A4E8A] uppercase text-[11px]">
                    Electronic Credit Ledger (ITC)
                  </div>
                  <div className="mt-1 grid grid-cols-3 gap-1 font-semibold text-slate-800">
                    <div>IGST: {formatINR(ledger.credit_igst)}</div>
                    <div>CGST: {formatINR(ledger.credit_cgst)}</div>
                    <div>SGST: {formatINR(ledger.credit_sgst)}</div>
                  </div>
                </div>
              </div>

              {/* Iconic GST Portal Quick Action Tiles */}
              <div className="p-3.5 bg-slate-50 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {quickPortalTiles.map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <Link
                      key={tile.label}
                      href={tile.href}
                      className={`${tile.color} hover:opacity-95 text-white rounded p-3 flex flex-col justify-between transition-opacity shadow-2xs`}
                    >
                      <Icon className="w-5 h-5 text-amber-300 mb-2" />
                      <div>
                        <div className="text-[11px] font-bold leading-tight">{tile.label}</div>
                        <div className="text-[10px] text-sky-100/90 mt-0.5">{tile.sub}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Student Progress KPI Cards (when logged in) */}
          {user && data && (
            <div className="space-y-5">
              <div className="bg-white border border-blue-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="text-xs sm:text-sm space-y-0.5">
                  <div className="font-bold text-[#0B1E3D]">
                    {user.full_name} <span className="font-mono text-blue-700">({user.register_number})</span>
                  </div>
                  <div className="text-slate-600">
                    {user.college_name} · {user.course} · {user.semester}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Performance Report PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCompleteWorkbookPdf()}
                    className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> Practical Workbook PDF
                  </button>
                  <Link
                    href="/profile"
                    className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B1E3D] border border-slate-300 text-xs font-semibold px-3.5 py-2 rounded"
                  >
                    Profile Settings
                  </Link>
                  {(user.role === "teacher" || user.role === "admin") && (
                    <Link
                      href="/teacher"
                      className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#0B1E3D] text-xs font-bold px-3.5 py-2 rounded"
                    >
                      <GraduationCap className="w-4 h-4" /> Teacher Dashboard
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white text-xs font-bold px-3.5 py-2 rounded"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-300" /> Admin (Add Teachers)
                    </Link>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
                  <div className="text-xs text-slate-500 font-semibold flex items-center justify-between">
                    Total Exercises <BookOpen className="w-4 h-4 text-blue-700" />
                  </div>
                  <div className="text-2xl font-bold text-[#0B1E3D] mt-1">{data.stats.totalExercises}</div>
                  <div className="text-[11px] text-slate-500">Modules 1 to 20</div>
                </div>

                <div className="bg-white border border-emerald-200 rounded-lg p-3.5 shadow-2xs">
                  <div className="text-xs text-emerald-700 font-semibold flex items-center justify-between">
                    Completed <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl font-bold text-emerald-800 mt-1">{data.stats.completedExercises}</div>
                  <div className="text-[11px] text-emerald-700">{progressPct}% Done</div>
                </div>

                <div className="bg-white border border-amber-200 rounded-lg p-3.5 shadow-2xs">
                  <div className="text-xs text-amber-700 font-semibold flex items-center justify-between">
                    Pending <Clock className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-2xl font-bold text-amber-800 mt-1">{data.stats.pendingExercises}</div>
                  <div className="text-[11px] text-amber-700">Remaining Modules</div>
                </div>

                <div className="bg-white border border-blue-200 rounded-lg p-3.5 shadow-2xs">
                  <div className="text-xs text-blue-800 font-semibold flex items-center justify-between">
                    Overall Marks <TrendingUp className="w-4 h-4 text-blue-700" />
                  </div>
                  <div className="text-2xl font-bold text-[#0B1E3D] mt-1">
                    {data.stats.earnedMarks} <span className="text-sm font-normal text-slate-500">/ {data.stats.possibleMaxMarks}</span>
                  </div>
                  <div className="text-[11px] text-slate-600">Accuracy: {data.stats.attemptedAccuracy}%</div>
                </div>

                <div className="bg-[#0B1E3D] text-white rounded-lg p-3.5 shadow-2xs col-span-2 lg:col-span-1">
                  <div className="text-xs text-sky-200 font-semibold flex items-center justify-between">
                    Grade Status <Award className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-lg font-bold mt-1">
                    {data.stats.completedExercises > 0 ? data.stats.grade : "Not Yet Rated"}
                  </div>
                  <div className="text-[11px] text-sky-200">
                    Invoices: {data.stats.invoicesCount} · EWB: {data.stats.ewaybillsCount}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#0B1E3D] mb-2">
                  <span>Learning Progress Across 20 GST Modules</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-700 to-emerald-600 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-blue-700" />
                    Assigned Faculty Exercises
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.assignments.map((a) => {
                      const done = completedModuleIds.includes(a.module_id);
                      return (
                        <div key={a.id} className="p-3 text-xs flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{a.title}</div>
                            <div className="text-slate-600 mt-0.5">{a.instructions}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Module {a.module_id} · Max Marks: {a.max_marks} · Due: {a.due_date}
                            </div>
                          </div>
                          <Link
                            href={`/modules/${a.module_id}`}
                            className={`px-3 py-1.5 rounded font-semibold shrink-0 ${
                              done ? "bg-emerald-100 text-emerald-800" : "bg-[#0B1E3D] text-white hover:bg-blue-900"
                            }`}
                          >
                            {done ? "Completed" : "Open Module"}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase">
                    Recent Portal Activities
                  </div>
                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {data.activities.map((act) => (
                      <div key={act.id} className="p-3 text-xs flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#0B1E3D]">{act.action}</div>
                          <div className="text-slate-600">{act.details}</div>
                        </div>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">
                          {act.created_at.slice(0, 16)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* All 20 Functional GST Modules Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B1E3D]">
                All 20 GST Simulation Modules (Theory + Portal Practice + Exercise)
              </h3>
              <Link href="/practical-lab" className="text-xs font-semibold text-blue-700 hover:underline">
                Open Practical Exercise Lab →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {GST_MODULES.map((m) => {
                const done = completedModuleIds.includes(m.id);
                const sub = data?.submissions.find((s) => s.module_id === m.id);
                return (
                  <Link
                    key={m.id}
                    href={`/modules/${m.id}`}
                    className="bg-white hover:bg-[#EBF2FA]/60 border border-slate-200 hover:border-blue-400 rounded-lg p-3.5 transition-all flex flex-col justify-between shadow-2xs group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#0B1E3D] text-white">
                          Module {m.id}
                        </span>
                        {done ? (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            {sub ? `${sub.score}/${sub.max_marks}` : "Done"}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-medium">Pending</span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-[#0B1E3D] group-hover:text-blue-800">
                        {m.shortTitle}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{m.summary}</p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-blue-700">
                      <span>{m.category}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
