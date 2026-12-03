"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  GraduationCap,
  KeyRound,
  Landmark,
  Loader2,
  ShieldCheck,
  Truck,
  UserPlus,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch, setStoredToken } from "@/lib/client-api";
import StudyTheoryBrowser from "@/components/StudyTheoryBrowser";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const { loginWithCredentials, refreshUser } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [belowTab, setBelowTab] = useState<"THEORY" | "PRACTICE">("THEORY");

  // Login state
  const [username, setUsername] = useState("student1");
  const [password, setPassword] = useState("pass123");
  const [captchaInput, setCaptchaInput] = useState("GST2026");

  // Student Registration state
  const [fullName, setFullName] = useState("");
  const [registerNumber, setRegisterNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [course, setCourse] = useState("B.Com");
  const [semester, setSemester] = useState("Semester 5");
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (captchaInput.trim().toUpperCase() !== "GST2026") {
      setMsg({ type: "err", text: "Please enter the verification characters shown: GST2026" });
      return;
    }
    setBusy(true);
    try {
      const loggedUser = await loginWithCredentials(username, password);
      router.push(
        loggedUser.role === "admin"
          ? "/admin"
          : loggedUser.role === "teacher"
          ? "/teacher"
          : "/"
      );
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Login failed" });
    } finally {
      setBusy(false);
    }
  };

  const handleQuickDemo = async (u: string, p: string) => {
    setMsg(null);
    setBusy(true);
    try {
      const loggedUser = await loginWithCredentials(u, p);
      router.push(
        loggedUser.role === "admin"
          ? "/admin"
          : loggedUser.role === "teacher"
          ? "/teacher"
          : "/"
      );
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Demo login failed" });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ token: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          register_number: registerNumber,
          college_name: collegeName,
          course,
          semester,
          username: regUsername,
          password: regPassword,
        }),
      });
      setStoredToken(res.token);
      await refreshUser();
      router.push("/");
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Registration failed" });
    } finally {
      setBusy(false);
    }
  };

  const portalServices = [
    {
      title: "1. New Registration (Form GST REG-01)",
      desc: "Part-A TRN generation, PAN/State validation, Aadhaar OTP simulation, ARN tracking & Registration PDF.",
      href: "/modules/1",
      icon: ShieldCheck,
    },
    {
      title: "2. Returns Dashboard (GSTR-1 & GSTR-3B)",
      desc: "Select FY/Period, prepare GSTR-1 & GSTR-3B online, offset ITC & cash, and file with simulated EVC.",
      href: "/gst-filing",
      icon: FileCheck2,
    },
    {
      title: "3. Create Challan (Form GST PMT-06)",
      desc: "Generate CPIN and simulate NetBanking/NEFT payment to credit your Electronic Cash Ledger.",
      href: "/gst-filing?tab=challan",
      icon: CreditCard,
    },
    {
      title: "4. Electronic Credit Ledger & ITC (Sec 49 / Rule 88A)",
      desc: "Practice IGST-first credit utilisation order and Purchase Register Section 17(5) screening.",
      href: "/modules/9",
      icon: Landmark,
    },
    {
      title: "5. Tax Invoice, Bill of Supply & Credit Notes",
      desc: "Prepare GST invoices with HSN/SAC codes, CGST/SGST/IGST calculations, live preview & PDF download.",
      href: "/modules/10",
      icon: FileText,
    },
    {
      title: "6. e-Way Bill Portal (Form EWB-01)",
      desc: "Generate SAMPLE-EWB numbers, verify ₹50,000 limit, compute Rule 138 validity, amend Part-B & cancel.",
      href: "/modules/13",
      icon: Truck,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* TOP: Authentic GST Portal Login Box + Quick Demo Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm transition-all duration-300 hover:shadow-md">
          <div className="animate-shimmer-header text-white px-4 py-2.5 flex items-center justify-between">
            <span className="font-bold text-sm transition-all duration-200">
              {mode === "login" ? "Login (Educational Practice Portal)" : "New Student Registration"}
            </span>
            <span className="text-[11px] bg-amber-400 text-[#0B1E3D] font-bold px-2 py-0.5 rounded animate-soft-pulse">
              Simulation Only
            </span>
          </div>

          {/* Animated Sliding Pill Switcher */}
          <div className="relative grid grid-cols-2 border-b border-slate-200 bg-slate-100 p-1">
            <div
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded bg-white shadow-xs border border-blue-200 transition-transform duration-300 ease-out ${
                mode === "register" ? "translate-x-full" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              onClick={() => {
                setMsg(null);
                setMode("login");
              }}
              className={`relative z-10 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 ${
                mode === "login" ? "text-[#0B1E3D]" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" /> Portal Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMsg(null);
                setMode("register");
              }}
              className={`relative z-10 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 ${
                mode === "register" ? "text-[#0B1E3D]" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> New Student Registration
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-hidden">
            {msg && (
              <div
                className={`mb-4 p-3 rounded border text-xs flex items-center gap-2 ${
                  msg.type === "ok"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 animate-fade-slide-up"
                    : "bg-red-50 border-red-300 text-red-900 animate-shake"
                }`}
              >
                {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {msg.text}
              </div>
            )}

            {mode === "login" ? (
              <form key="login-form" onSubmit={handleLogin} className="space-y-3.5 animate-form-in-reverse">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Username <span className="text-red-600">*</span>
                  </label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Enter Username (e.g. student1)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#1A4E8A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter Password"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#1A4E8A]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Type the characters shown <span className="text-red-600">*</span>
                    </label>
                    <input
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-[#1A4E8A]"
                    />
                  </div>
                  <div
                    className={`border rounded px-4 py-2 text-center font-mono font-extrabold tracking-[0.25em] text-base select-none transition-all duration-300 flex items-center justify-center gap-2 ${
                      captchaInput.trim().toUpperCase() === "GST2026"
                        ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                        : "bg-[#EBF2FA] border-blue-300 text-[#0B1E3D]"
                    }`}
                  >
                    <span>GST2026</span>
                    {captchaInput.trim().toUpperCase() === "GST2026" && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-[#1A4E8A] hover:bg-[#0B1E3D] active:scale-[0.99] text-white font-bold text-sm py-2.5 rounded cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 shadow-xs"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                  {busy ? "Signing In..." : "LOGIN TO PRACTICE PORTAL"}
                </button>
              </form>
            ) : (
              <form key="register-form" onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-form-in">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="e.g. Karthik Raja" className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Register Number *</label>
                  <input value={registerNumber} onChange={(e) => setRegisterNumber(e.target.value)} required placeholder="e.g. 24BCOM1055" className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">College Name *</label>
                  <input value={collegeName} onChange={(e) => setCollegeName(e.target.value)} required placeholder="e.g. Salem Commerce College" className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Course *</label>
                  <select value={course} onChange={(e) => setCourse(e.target.value)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-white transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700">
                    <option>B.Com</option>
                    <option>M.Com</option>
                    <option>CA Intermediate / Final</option>
                    <option>CMA</option>
                    <option>BBA / MBA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester *</label>
                  <input value={semester} onChange={(e) => setSemester(e.target.value)} required className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Username *</label>
                  <input value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
                  <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required minLength={4} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-700" />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" disabled={busy} className="w-full bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white font-bold text-sm py-2.5 rounded cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 shadow-xs">
                    {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                    {busy ? "Creating Account..." : "CREATE STUDENT ACCOUNT"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Quick Demo Logins & Educational Warning */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#EBF2FA] border border-blue-200 rounded-lg p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#0B1E3D] uppercase">
              Instant Demo Logins (Sample Accounts)
            </div>
            <div className="space-y-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleQuickDemo("student1", "pass123")}
                className="w-full bg-white hover:bg-blue-50 border border-blue-300 rounded p-2.5 text-left flex items-center justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs group"
              >
                <div>
                  <div className="text-xs font-bold text-[#0B1E3D]">Sample Student (B.Com)</div>
                  <div className="text-[11px] text-slate-600 font-mono">student1 / pass123</div>
                </div>
                <ArrowRight className="w-4 h-4 text-blue-700 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleQuickDemo("student2", "pass123")}
                className="w-full bg-white hover:bg-blue-50 border border-blue-300 rounded p-2.5 text-left flex items-center justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs group"
              >
                <div>
                  <div className="text-xs font-bold text-[#0B1E3D]">Sample Student (CA Intermediate)</div>
                  <div className="text-[11px] text-slate-600 font-mono">student2 / pass123</div>
                </div>
                <ArrowRight className="w-4 h-4 text-blue-700 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleQuickDemo("teacher1", "teach123")}
                className="w-full bg-[#0B1E3D] hover:bg-blue-900 text-white rounded p-2.5 text-left flex items-center justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs group"
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-amber-300" /> Sample Faculty / Teacher
                  </div>
                  <div className="text-[11px] text-sky-200 font-mono">teacher1 / teach123</div>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-300 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <Link
                href="/admin"
                className="w-full bg-slate-800 hover:bg-slate-900 text-white rounded p-2.5 text-left flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs group"
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-300" /> Administrator Login (Add Teachers)
                  </div>
                  <div className="text-[11px] text-slate-300">Credentials required — not listed on demo page</div>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-300 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="bg-amber-50 border-l-4 border-red-600 rounded p-3.5 text-xs text-slate-800 space-y-1">
            <div className="font-bold text-red-800 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Educational Purpose Notice
            </div>
            <p className="leading-relaxed">
              This portal replicates the structure and workflows of India&apos;s GST Portal (<strong>www.gst.gov.in</strong>) purely for academic training. No real GSTN API calls, tax payments, or government filings occur.
            </p>
          </div>
        </div>
      </div>

      {/* BELOW LOGIN: Dual Mode — Study on Theory & Practice on GST Portal */}
      <div className="border-t-2 border-blue-200 pt-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#0B1E3D]">
              Below Login: Study GST Theory &amp; Practice on Original-Style GST Portal
            </h3>
            <p className="text-xs text-slate-600">
              Choose whether to study GST Theory first or jump directly into realistic GST Portal practice screens.
            </p>
          </div>

          <div className="flex rounded-lg overflow-hidden border border-[#1A4E8A]">
            <button
              type="button"
              onClick={() => setBelowTab("THEORY")}
              className={`px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                belowTab === "THEORY"
                  ? "bg-[#1A4E8A] text-white"
                  : "bg-white text-[#1A4E8A] hover:bg-blue-50"
              }`}
            >
              <BookOpen className="w-4 h-4" /> Study on Theory (20 Chapters)
            </button>
            <button
              type="button"
              onClick={() => setBelowTab("PRACTICE")}
              className={`px-4 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                belowTab === "PRACTICE"
                  ? "bg-[#1A4E8A] text-white"
                  : "bg-white text-[#1A4E8A] hover:bg-blue-50"
              }`}
            >
              <FileCheck2 className="w-4 h-4" /> Practice Website (GST Portal)
            </button>
          </div>
        </div>

        {belowTab === "THEORY" ? (
          <StudyTheoryBrowser compact />
        ) : (
          <div className="bg-white border border-blue-200 rounded-lg p-4 sm:p-5 space-y-4">
            <div className="bg-red-50 border border-red-200 rounded p-2.5 text-xs font-bold text-red-800 text-center">
              EDUCATIONAL PRACTICE ENVIRONMENT — INSPIRED BY WWW.GST.GOV.IN (NOT AN OFFICIAL GOVERNMENT PORTAL)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {portalServices.map((srv) => {
                const Icon = srv.icon;
                return (
                  <Link
                    key={srv.title}
                    href={srv.href}
                    className="border border-blue-200 hover:border-[#1A4E8A] bg-[#F3F7FC]/60 hover:bg-[#EBF2FA] rounded-lg p-4 flex flex-col justify-between transition-colors group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[#1A4E8A] font-bold text-sm">
                        <Icon className="w-4 h-4 shrink-0" />
                        {srv.title}
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{srv.desc}</p>
                    </div>
                    <div className="mt-3 text-xs font-bold text-[#0B1E3D] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Launch Portal Screen <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <PortalShell pageTitle="Taxpayer / Student Login — Study Theory & Practice GST Portal">
      <Suspense fallback={<div className="text-sm text-slate-600">Loading login form...</div>}>
        <LoginFormInner />
      </Suspense>
    </PortalShell>
  );
}
