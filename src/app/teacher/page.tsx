"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPlus,
  Download,
  GraduationCap,
  RotateCcw,
  UserPlus,
  Users,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";
import { GST_MODULES, MODULE_EXERCISES } from "@/lib/gst-data";
import {
  downloadClassPerformancePdf,
  downloadStudentPerformancePdf,
} from "@/lib/pdf-generator";

interface StudentSummary {
  id: number;
  username: string;
  full_name: string;
  register_number: string;
  college_name: string;
  course: string;
  semester: string;
  completedCount: number;
  totalExercises: number;
  earnedMarks: number;
  totalPossibleMarks: number;
  averageAccuracy: number;
}

interface SubmissionRow {
  id: number;
  user_id: number;
  module_id: number;
  score: number;
  max_marks: number;
  is_passed: number;
  mistakes: { fieldLabel: string; studentValue: string; expectedValue: string }[];
  submitted_at: string;
  full_name: string;
  register_number: string;
}

interface AssessmentRow {
  id: number;
  user_id: number;
  level: string;
  score: number;
  max_marks: number;
  percentage: number;
  grade: string;
  submitted_at: string;
}

interface AssignmentRow {
  id: number;
  title: string;
  module_id: number;
  assigned_to_user_id: number | null;
  assigned_student_name: string | null;
  max_marks: number;
  due_date: string;
  instructions: string;
}

interface ColleagueTeacherRow {
  id: number;
  username: string;
  full_name: string;
  register_number: string;
  college_name: string;
  course: string;
  semester: string;
  created_at: string;
}

export default function TeacherDashboardPage() {
  const { user, loading } = useAuth();
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [colleagueTeachers, setColleagueTeachers] = useState<ColleagueTeacherRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRow[]>([]);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Add Student Form
  const [sName, setSName] = useState("");
  const [sRegNo, setSRegNo] = useState("");
  const [sCourse, setSCourse] = useState("B.Com");
  const [sSem, setSSem] = useState("Semester 5");
  const [sUser, setSUser] = useState("");
  const [sPass, setSPass] = useState("pass123");

  // Add Same-College Teacher Form
  const [ctName, setCtName] = useState("");
  const [ctFacultyId, setCtFacultyId] = useState("");
  const [ctDept, setCtDept] = useState("Department of Commerce & Taxation");
  const [ctDesignation, setCtDesignation] = useState("Assistant Professor");
  const [ctUser, setCtUser] = useState("");
  const [ctPass, setCtPass] = useState("");

  // Create Assignment Form
  const [aTitle, setATitle] = useState("");
  const [aModId, setAModId] = useState(4);
  const [aStudentId, setAStudentId] = useState("");
  const [aMarks, setAMarks] = useState(10);
  const [aDue, setADue] = useState("2026-12-28");
  const [aInstructions, setAInstructions] = useState(
    "Complete the portal simulation and submit the practical exercise."
  );

  const loadData = () => {
    if (!user || (user.role !== "teacher" && user.role !== "admin")) return;
    apiFetch<{
      students: StudentSummary[];
      colleagueTeachers: ColleagueTeacherRow[];
      submissions: SubmissionRow[];
      assessments: AssessmentRow[];
      assignments: AssignmentRow[];
    }>("/api/teacher")
      .then((d) => {
        setStudents(d.students);
        setColleagueTeachers(d.colleagueTeachers || []);
        setSubmissions(d.submissions);
        setAssessments(d.assessments);
        setAssignments(d.assignments);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/teacher", {
        method: "POST",
        body: JSON.stringify({
          action: "ADD_STUDENT",
          full_name: sName,
          register_number: sRegNo,
          course: sCourse,
          semester: sSem,
          username: sUser,
          password: sPass,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      setSName("");
      setSRegNo("");
      setSUser("");
      loadData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    }
  };

  const handleAddColleagueTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/teacher", {
        method: "POST",
        body: JSON.stringify({
          action: "ADD_COLLEAGUE_TEACHER",
          full_name: ctName,
          register_number: ctFacultyId,
          college_name: user?.college_name,
          course: ctDept,
          semester: ctDesignation,
          username: ctUser,
          password: ctPass,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      setCtName("");
      setCtFacultyId("");
      setCtUser("");
      setCtPass("");
      loadData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed to add teacher" });
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/teacher", {
        method: "POST",
        body: JSON.stringify({
          action: "CREATE_ASSIGNMENT",
          title: aTitle,
          module_id: aModId,
          assigned_to_user_id: aStudentId ? Number(aStudentId) : null,
          max_marks: aMarks,
          due_date: aDue,
          instructions: aInstructions,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      setATitle("");
      loadData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    }
  };

  const handleResetExercises = async (targetUserId?: number) => {
    setMsg(null);
    try {
      const res = await apiFetch<{ message: string }>("/api/teacher", {
        method: "POST",
        body: JSON.stringify({
          action: "RESET_EXERCISES",
          user_id: targetUserId ?? null,
        }),
      });
      setMsg({ type: "ok", text: res.message });
      loadData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Reset failed" });
    }
  };

  if (!loading && (!user || (user.role !== "teacher" && user.role !== "admin"))) {
    return (
      <PortalShell pageTitle="Teacher / Faculty Dashboard">
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-5 text-sm space-y-3">
          <div className="font-bold text-[#0B1E3D] flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Faculty / Teacher Authentication Required
          </div>
          <p className="text-slate-700 text-xs">
            Sign in with the sample faculty credentials (<strong>teacher1 / teach123</strong>) to manage students, assign GST modules, review submissions, and download class-wise reports.
          </p>
          <Link
            href="/login?role=teacher"
            className="inline-block bg-[#0B1E3D] text-white text-xs font-bold px-4 py-2 rounded"
          >
            Go to Faculty Login →
          </Link>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell pageTitle="Teacher / Faculty Management Dashboard">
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

        {/* Top Action Strip */}
        <div className="bg-white border border-blue-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm">
            <strong className="text-[#0B1E3D]">Faculty Cohort Overview:</strong>{" "}
            {students.length} Students · {submissions.length} Practical Submissions · {assignments.length} Active Assignments
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadClassPerformancePdf(students)}
              className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Class-Wise Report PDF
            </button>
            <button
              type="button"
              onClick={() => handleResetExercises()}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reset All Class Exercises
            </button>
          </div>
        </div>

        {/* Add Student + Create Assignment + Add Same-College Teacher Forms */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form onSubmit={handleAddStudent} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="text-sm font-bold text-[#0B1E3D] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-700" /> Add New Student Account
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <input value={sName} onChange={(e) => setSName(e.target.value)} required placeholder="Student Full Name *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={sRegNo} onChange={(e) => setSRegNo(e.target.value)} required placeholder="Register Number *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={sCourse} onChange={(e) => setSCourse(e.target.value)} required placeholder="Course (e.g. B.Com)" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={sSem} onChange={(e) => setSSem(e.target.value)} required placeholder="Semester" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={sUser} onChange={(e) => setSUser(e.target.value)} required placeholder="Username *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={sPass} onChange={(e) => setSPass(e.target.value)} required placeholder="Initial Password *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <button type="submit" className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
              Create Student Account
            </button>
          </form>

          <form onSubmit={handleAddColleagueTeacher} className="bg-white border border-blue-200 rounded-lg p-4 space-y-3">
            <div className="text-sm font-bold text-[#0B1E3D] flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-700" /> Add Same-College Teacher
              </span>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded">
                Same College Only
              </span>
            </div>
            <div className="text-[11px] bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-slate-700">
              College: <strong>{user?.college_name}</strong>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <input value={ctName} onChange={(e) => setCtName(e.target.value)} required placeholder="Teacher Full Name *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={ctFacultyId} onChange={(e) => setCtFacultyId(e.target.value)} required placeholder="Faculty ID *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={ctDept} onChange={(e) => setCtDept(e.target.value)} required placeholder="Department" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={ctDesignation} onChange={(e) => setCtDesignation(e.target.value)} required placeholder="Designation" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={ctUser} onChange={(e) => setCtUser(e.target.value)} required placeholder="Teacher Username *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input type="password" value={ctPass} onChange={(e) => setCtPass(e.target.value)} required minLength={4} placeholder="Password (min 4) *" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
              Add Same-College Teacher
            </button>
          </form>

          <form onSubmit={handleCreateAssignment} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="text-sm font-bold text-[#0B1E3D] flex items-center gap-2">
              <ClipboardPlus className="w-4 h-4 text-blue-700" /> Create & Assign GST Module Task
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <input value={aTitle} onChange={(e) => setATitle(e.target.value)} required placeholder="Assignment Title *" className="col-span-2 px-2.5 py-1.5 border border-slate-300 rounded" />
              <select value={aModId} onChange={(e) => setAModId(Number(e.target.value))} className="px-2.5 py-1.5 border border-slate-300 rounded bg-white">
                {GST_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>Module {m.id}: {m.shortTitle}</option>
                ))}
              </select>
              <select value={aStudentId} onChange={(e) => setAStudentId(e.target.value)} className="px-2.5 py-1.5 border border-slate-300 rounded bg-white">
                <option value="">Assign to All Students</option>
                {students.map((st) => (
                  <option key={st.id} value={st.id}>{st.full_name} ({st.register_number})</option>
                ))}
              </select>
              <input type="number" value={aMarks} onChange={(e) => setAMarks(Number(e.target.value) || 10)} placeholder="Max Marks" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input type="date" value={aDue} onChange={(e) => setADue(e.target.value)} className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input value={aInstructions} onChange={(e) => setAInstructions(e.target.value)} placeholder="Instructions" className="col-span-2 px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <button type="submit" className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
              Publish Assignment
            </button>
          </form>
        </div>

        {/* Student Progress Table */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-700" /> Student Progress & Individual Reports
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-2.5">Reg No & Name</th>
                  <th className="p-2.5">Course / Sem</th>
                  <th className="p-2.5">Completed</th>
                  <th className="p-2.5">Total Marks</th>
                  <th className="p-2.5">Accuracy</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st.id}>
                    <td className="p-2.5">
                      <div className="font-bold text-[#0B1E3D]">{st.full_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{st.register_number} · @{st.username}</div>
                    </td>
                    <td className="p-2.5">{st.course} ({st.semester})</td>
                    <td className="p-2.5 font-semibold">{st.completedCount} / {st.totalExercises}</td>
                    <td className="p-2.5 font-semibold">{st.earnedMarks} / {st.totalPossibleMarks}</td>
                    <td className="p-2.5 font-bold">{st.averageAccuracy}%</td>
                    <td className="p-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const stSubs = submissions.filter((s) => s.user_id === st.id);
                          const stAss = assessments.filter((a) => a.user_id === st.id);
                          downloadStudentPerformancePdf({
                            fullName: st.full_name,
                            registerNumber: st.register_number,
                            collegeName: st.college_name,
                            course: st.course,
                            semester: st.semester,
                            completedExercises: st.completedCount,
                            totalExercises: st.totalExercises,
                            earnedMarks: st.earnedMarks,
                            possibleMaxMarks: st.totalPossibleMarks,
                            accuracyPercent: st.averageAccuracy,
                            grade: st.averageAccuracy >= 90 ? "Excellent" : st.averageAccuracy >= 75 ? "Very Good" : st.averageAccuracy >= 60 ? "Good" : "In Progress",
                            submissions: stSubs.map((s) => ({
                              moduleId: s.module_id,
                              moduleTitle: GST_MODULES.find((m) => m.id === s.module_id)?.shortTitle || `Module ${s.module_id}`,
                              score: s.score,
                              maxMarks: s.max_marks,
                              submittedAt: s.submitted_at,
                            })),
                            assessments: stAss,
                          });
                        }}
                        className="px-2 py-1 bg-emerald-700 text-white rounded hover:bg-emerald-800 cursor-pointer"
                      >
                        Report PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResetExercises(st.id)}
                        className="px-2 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 cursor-pointer"
                      >
                        Reset
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Same-College Faculty Directory */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-700" /> Same-College Faculty Directory ({user?.college_name})
            </span>
            <span>{colleagueTeachers.length} Faculty</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-2.5">Faculty Name &amp; ID</th>
                  <th className="p-2.5">Username</th>
                  <th className="p-2.5">Department</th>
                  <th className="p-2.5">Designation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {colleagueTeachers.map((ct) => (
                  <tr key={ct.id}>
                    <td className="p-2.5">
                      <div className="font-bold text-[#0B1E3D]">{ct.full_name}</div>
                      <div className="font-mono text-[11px] text-slate-500">{ct.register_number}</div>
                    </td>
                    <td className="p-2.5 font-mono text-blue-800">@{ct.username}</td>
                    <td className="p-2.5">{ct.course}</td>
                    <td className="p-2.5">{ct.semester}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Review Practical Submissions */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase">
            Practical Submissions Review ({submissions.length})
          </div>
          {submissions.length === 0 ? (
            <p className="p-4 text-xs text-slate-500">No practical exercise submissions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {submissions.map((sub) => {
                const ex = MODULE_EXERCISES.find((e) => e.moduleId === sub.module_id);
                return (
                  <div key={sub.id} className="p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#0B1E3D]">{sub.full_name} ({sub.register_number})</span>{" "}
                      — Module {sub.module_id}: {ex?.title}
                      {sub.mistakes.length > 0 && (
                        <div className="text-red-700 mt-0.5">
                          Mistakes: {sub.mistakes.map((m) => m.fieldLabel).join(", ")}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-bold ${sub.is_passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                        {sub.score} / {sub.max_marks}
                      </span>
                      <span className="text-slate-400">{sub.submitted_at.slice(0, 16)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
