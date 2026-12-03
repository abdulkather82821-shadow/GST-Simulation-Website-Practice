"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";

interface TeacherRow {
  id: number;
  username: string;
  full_name: string;
  register_number: string;
  college_name: string;
  course: string;
  semester: string;
  created_at: string;
}

export default function AdminDashboardPage() {
  const { user, loading, loginWithCredentials, logout } = useAuth();
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [stats, setStats] = useState<{ teacherCount: number; studentCount: number }>({
    teacherCount: 0,
    studentCount: 0,
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Admin Login Form (intentionally empty — never prefilled or exposed)
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Add Teacher Form
  const [tName, setTName] = useState("");
  const [tFacultyId, setTFacultyId] = useState("");
  const [tCollege, setTCollege] = useState("Salem Government Commerce College");
  const [tDept, setTDept] = useState("Department of Commerce & Taxation");
  const [tDesignation, setTDesignation] = useState("Assistant Professor");
  const [tUsername, setTUsername] = useState("");
  const [tPassword, setTPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reset Password inline state
  const [resetTargetId, setResetTargetId] = useState<number | null>(null);
  const [resetNewPass, setResetNewPass] = useState("");

  const loadAdminData = () => {
    if (!user || user.role !== "admin") return;
    apiFetch<{
      teachers: TeacherRow[];
      stats: { teacherCount: number; studentCount: number };
    }>("/api/admin")
      .then((d) => {
        setTeachers(d.teachers);
        setStats(d.stats);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setAuthBusy(true);
    try {
      const signed = await loginWithCredentials(adminUsername.trim(), adminPassword);
      if (signed.role !== "admin") {
        await logout();
        setMsg({
          type: "err",
          text: "Access denied. Only an Administrator account can open the Teacher Management Console.",
        });
        return;
      }
      setAdminUsername("");
      setAdminPassword("");
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Invalid administrator credentials.",
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/admin", {
        method: "POST",
        body: JSON.stringify({
          action: "ADD_TEACHER",
          full_name: tName,
          register_number: tFacultyId,
          college_name: tCollege,
          course: tDept,
          semester: tDesignation,
          username: tUsername,
          password: tPassword,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      setTName("");
      setTFacultyId("");
      setTUsername("");
      setTPassword("");
      loadAdminData();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to add teacher.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetTeacherPassword = async (teacherId: number) => {
    if (resetNewPass.length < 4) {
      setMsg({ type: "err", text: "New password must be at least 4 characters." });
      return;
    }
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/admin", {
        method: "POST",
        body: JSON.stringify({
          action: "RESET_TEACHER_PASSWORD",
          teacher_id: teacherId,
          password: resetNewPass,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      setResetTargetId(null);
      setResetNewPass("");
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Password update failed.",
      });
    }
  };

  const handleDeleteTeacher = async (teacher: TeacherRow) => {
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/admin", {
        method: "POST",
        body: JSON.stringify({
          action: "DELETE_TEACHER",
          teacher_id: teacher.id,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      loadAdminData();
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to remove teacher.",
      });
    }
  };

  if (loading) {
    return (
      <PortalShell pageTitle="Administrator Login — Teacher Management">
        <div className="text-sm text-slate-600">Checking session...</div>
      </PortalShell>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <PortalShell pageTitle="Administrator Login — Add Teacher Console">
        <div className="max-w-lg mx-auto my-4 bg-white border border-slate-300 rounded-lg overflow-hidden shadow-sm animate-fade-slide-up">
          <div className="animate-shimmer-header text-white px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Lock className="w-4 h-4 text-amber-300" />
              Administrator Authentication
            </div>
            <span className="text-[11px] bg-red-600 text-white font-bold px-2 py-0.5 rounded">
              Restricted
            </span>
          </div>

          <div className="p-5 space-y-4">
            <div className="bg-amber-50 border border-amber-300 rounded p-3 text-xs text-amber-950 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                Only authorized Portal Administrators can add or manage Teacher / Faculty accounts. Administrator credentials are never shown on public or demo screens.
              </div>
            </div>

            {user && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3 text-xs text-blue-900">
                Currently signed in as <strong>{user.full_name}</strong> ({user.role}). Sign in with an Administrator account below to switch to Admin Console.
              </div>
            )}

            {msg && (
              <div
                className={`p-3 rounded border text-xs flex items-center gap-2 ${
                  msg.type === "ok"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                    : "bg-red-50 border-red-300 text-red-900 animate-shake"
                }`}
              >
                {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {msg.text}
              </div>
            )}

            <form onSubmit={handleAdminSignIn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Administrator Username *
                </label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  required
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="Enter administrator username"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Administrator Password *
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  placeholder="Enter administrator password"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white font-bold text-sm py-2.5 rounded cursor-pointer flex items-center justify-center gap-2"
              >
                <KeyRound className="w-4 h-4" />
                {authBusy ? "Verifying Admin..." : "SIGN IN AS ADMINISTRATOR"}
              </button>
            </form>
          </div>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell pageTitle="Administrator Console — Add & Manage Teachers">
      <div className="space-y-6">
        {msg && (
          <div
            className={`p-3 rounded border text-xs font-medium flex items-center gap-2 ${
              msg.type === "ok"
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : "bg-red-50 border-red-300 text-red-900"
            }`}
          >
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        {/* Top Summary Strip */}
        <div className="bg-white border border-blue-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0B1E3D] text-amber-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-xs sm:text-sm">
              <div className="font-bold text-[#0B1E3D]">
                Administrator: {user.full_name} (@{user.username})
              </div>
              <div className="text-slate-600">
                {stats.teacherCount} Registered Teachers · {stats.studentCount} Registered Students
              </div>
            </div>
          </div>

          <Link
            href="/teacher"
            className="inline-flex items-center gap-1.5 bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white text-xs font-bold px-3.5 py-2 rounded"
          >
            <GraduationCap className="w-4 h-4" /> Open Teacher &amp; Student Cohort Dashboard
          </Link>
        </div>

        {/* Add New Teacher Form */}
        <form
          onSubmit={handleAddTeacher}
          className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs"
        >
          <div className="bg-[#1A4E8A] text-white px-4 py-2.5 text-xs font-bold uppercase flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-amber-300" />
            Add New Teacher / Faculty Account
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Teacher Full Name *</label>
              <input
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                required
                placeholder="e.g. Dr. K. Subramanian"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Faculty ID / Code *</label>
              <input
                value={tFacultyId}
                onChange={(e) => setTFacultyId(e.target.value)}
                required
                placeholder="e.g. FAC-GST-002"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">College / Institution *</label>
              <input
                value={tCollege}
                onChange={(e) => setTCollege(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Department</label>
              <input
                value={tDept}
                onChange={(e) => setTDept(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Designation</label>
              <input
                value={tDesignation}
                onChange={(e) => setTDesignation(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Teacher Login Username *</label>
              <input
                value={tUsername}
                onChange={(e) => setTUsername(e.target.value)}
                required
                placeholder="e.g. prof_subra"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Teacher Login Password *</label>
              <input
                type="password"
                value={tPassword}
                onChange={(e) => setTPassword(e.target.value)}
                required
                minLength={4}
                placeholder="Minimum 4 characters"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-5 py-2.5 rounded cursor-pointer flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                {submitting ? "Creating Teacher Account..." : "Add Teacher Account"}
              </button>
            </div>
          </div>
        </form>

        {/* Registered Teachers Directory */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
          <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-700" />
            Registered Teachers &amp; Faculty ({teachers.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">Faculty ID &amp; Name</th>
                  <th className="p-3">Username</th>
                  <th className="p-3">College &amp; Department</th>
                  <th className="p-3">Designation</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td className="p-3">
                      <div className="font-bold text-[#0B1E3D]">{t.full_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{t.register_number}</div>
                    </td>
                    <td className="p-3 font-mono font-semibold text-blue-800">@{t.username}</td>
                    <td className="p-3">
                      <div>{t.college_name}</div>
                      <div className="text-[11px] text-slate-500">{t.course}</div>
                    </td>
                    <td className="p-3">{t.semester}</td>
                    <td className="p-3 space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(resetTargetId === t.id ? null : t.id);
                            setResetNewPass("");
                          }}
                          className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 font-semibold cursor-pointer"
                        >
                          Reset Password
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                      {resetTargetId === t.id && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <input
                            type="password"
                            value={resetNewPass}
                            onChange={(e) => setResetNewPass(e.target.value)}
                            placeholder="New password"
                            className="px-2 py-1 border border-slate-300 rounded text-xs w-32"
                          />
                          <button
                            type="button"
                            onClick={() => handleResetTeacherPassword(t.id)}
                            className="px-2.5 py-1 bg-[#0B1E3D] text-white rounded text-xs font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
