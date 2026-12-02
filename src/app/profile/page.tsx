"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  KeyRound,
  Save,
  ShieldCheck,
  UserCheck,
  UserCog,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch, setStoredToken } from "@/lib/client-api";

interface ProfileRecord {
  id: number;
  username: string;
  role: "student" | "teacher" | "admin";
  full_name: string;
  register_number: string;
  college_name: string;
  course: string;
  semester: string;
  created_at: string;
}

export default function ProfileSettingsPage() {
  const { user, loading, refreshUser } = useAuth();
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [fullName, setFullName] = useState("");
  const [registerNumber, setRegisterNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ profile: ProfileRecord }>("/api/auth/profile")
      .then((res) => {
        const p = res.profile;
        setProfile(p);
        setFullName(p.full_name);
        setRegisterNumber(p.register_number);
        setCollegeName(p.college_name);
        setCourse(p.course);
        setSemester(p.semester);
      })
      .catch(() => {});
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    if (newPassword && newPassword !== confirmPassword) {
      setMsg({ type: "err", text: "New password and confirm password do not match." });
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<{ profile: ProfileRecord; token?: string; message: string }>("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName,
          register_number: registerNumber,
          college_name: collegeName,
          course,
          semester,
          current_password: currentPassword || undefined,
          new_password: newPassword || undefined,
        }),
      });
      if (res.token) {
        setStoredToken(res.token);
      }
      setProfile(res.profile);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      await refreshUser();
      setMsg({ type: "ok", text: res.message });
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save profile settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PortalShell pageTitle="Profile & Account Settings">
        <div className="text-sm text-slate-600">Loading profile settings...</div>
      </PortalShell>
    );
  }

  if (!user) {
    return (
      <PortalShell pageTitle="Profile & Account Settings">
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-5 text-sm space-y-3">
          <div className="font-bold text-[#0B1E3D]">Sign In Required</div>
          <p className="text-xs text-slate-700">
            Please sign in as a Student, Teacher, or Administrator to edit your profile settings and password.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/login"
              className="inline-block bg-[#1A4E8A] text-white text-xs font-bold px-4 py-2 rounded"
            >
              Student / Teacher Login →
            </Link>
            <Link
              href="/admin"
              className="inline-block bg-[#0B1E3D] text-white text-xs font-bold px-4 py-2 rounded"
            >
              Administrator Login →
            </Link>
          </div>
        </div>
      </PortalShell>
    );
  }

  const roleLabels =
    user.role === "admin"
      ? {
          badge: "Portal Administrator",
          idLabel: "Administrator ID",
          deptLabel: "Division / Wing",
          termLabel: "Title / Authority",
        }
      : user.role === "teacher"
      ? {
          badge: "Faculty / Teacher",
          idLabel: "Faculty ID / Code",
          deptLabel: "Department",
          termLabel: "Designation",
        }
      : {
          badge: "Student",
          idLabel: "Register Number",
          deptLabel: "Course / Program",
          termLabel: "Semester / Batch",
        };

  return (
    <PortalShell pageTitle="Profile Editing & Account Settings">
      <div className="max-w-4xl space-y-6 animate-fade-slide-up">
        {/* Account Overview Header Card */}
        <div className="bg-white border border-blue-200 rounded-lg p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#0B1E3D] text-amber-300 flex items-center justify-center shrink-0">
              {user.role === "admin" ? (
                <ShieldCheck className="w-6 h-6" />
              ) : (
                <UserCog className="w-6 h-6" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-[#0B1E3D]">{user.full_name}</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0B1E3D] border border-blue-200">
                  {roleLabels.badge}
                </span>
              </div>
              <div className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold text-blue-800">@{user.username}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {user.college_name}
                </span>
                {profile?.created_at && (
                  <>
                    <span>·</span>
                    <span>Joined {profile.created_at.slice(0, 10)}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="text-xs font-bold bg-[#0B1E3D] text-white px-3 py-2 rounded hover:bg-blue-900"
              >
                Admin Panel →
              </Link>
            )}
            {(user.role === "teacher" || user.role === "admin") && (
              <Link
                href="/teacher"
                className="text-xs font-bold bg-[#1A4E8A] text-white px-3 py-2 rounded hover:bg-[#0B1E3D]"
              >
                Teacher Dashboard →
              </Link>
            )}
          </div>
        </div>

        {msg && (
          <div
            className={`p-3 rounded border text-xs font-medium flex items-center gap-2 ${
              msg.type === "ok"
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : "bg-red-50 border-red-300 text-red-900 animate-shake"
            }`}
          >
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          {/* Personal & Institution Details */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
            <div className="bg-[#1A4E8A] text-white px-4 py-2.5 text-xs font-bold uppercase flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-amber-300" />
              Profile Information ({roleLabels.badge})
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Username (Read-Only)
                </label>
                <input
                  value={user.username}
                  disabled
                  className="w-full px-3 py-2 border border-slate-200 rounded bg-slate-100 text-slate-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {roleLabels.idLabel} *
                </label>
                <input
                  value={registerNumber}
                  onChange={(e) => setRegisterNumber(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  College / Institution Name *
                </label>
                <input
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {roleLabels.deptLabel} *
                </label>
                <input
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {roleLabels.termLabel} *
                </label>
                <input
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>
          </div>

          {/* Password Change Card */}
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
            <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-700" />
              Change Password (Optional)
            </div>
            <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Required only to change password"
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Min 4 characters"
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter new password"
                  className="w-full px-3 py-2 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded shadow-xs cursor-pointer transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving Settings..." : "Save Profile Settings"}
            </button>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
