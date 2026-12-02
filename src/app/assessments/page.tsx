"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Play, RefreshCw, XCircle } from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";
import {
  ASSESSMENT_BANK,
  AssessmentLevel,
  AssessmentQuestion,
} from "@/lib/assessment-bank";
import { GST_MODULES } from "@/lib/gst-data";
import { getGrade } from "@/lib/gst-engine";

interface AttemptResult {
  id: number;
  level: string;
  moduleFilter: string;
  totalQuestions: number;
  score: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  details: {
    id: string;
    moduleId: number;
    type: string;
    prompt: string;
    studentAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    awarded: number;
    marks: number;
    explanation: string;
  }[];
}

export default function AssessmentsPage() {
  const { user } = useAuth();
  const [levelFilter, setLevelFilter] = useState<AssessmentLevel | "All">("All");
  const [moduleFilter, setModuleFilter] = useState<string>("ALL");
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [history, setHistory] = useState<
    { id: number; level: string; score: number; max_marks: number; percentage: number; grade: string; submitted_at: string }[]
  >([]);
  const [busy, setBusy] = useState(false);

  const loadHistory = () => {
    if (!user) return;
    apiFetch<{
      attempts: { id: number; level: string; score: number; max_marks: number; percentage: number; grade: string; submitted_at: string }[];
    }>("/api/assessments")
      .then((d) => setHistory(d.attempts))
      .catch(() => {});
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const startTest = () => {
    let pool = ASSESSMENT_BANK.filter((q) => {
      const levelOk = levelFilter === "All" || q.level === levelFilter;
      const modOk = moduleFilter === "ALL" || q.moduleId === Number(moduleFilter);
      return levelOk && modOk;
    });
    if (pool.length === 0) {
      pool = ASSESSMENT_BANK.filter((q) => levelFilter === "All" || q.level === levelFilter);
    }
    // Randomise order cleanly
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    setQuestions(shuffled);
    setAnswers({});
    setResult(null);
  };

  useEffect(() => {
    startTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to submit and record your assessment score.");
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ attempt: AttemptResult }>("/api/assessments", {
        method: "POST",
        body: JSON.stringify({
          level: levelFilter === "All" ? "Comprehensive" : levelFilter,
          moduleFilter: moduleFilter === "ALL" ? "All Modules" : `Module ${moduleFilter}`,
          questionIds: questions.map((q) => q.id),
          answers,
        }),
      });
      setResult(res.attempt);
      loadHistory();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to evaluate test.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalShell pageTitle="Student GST Assessment & Evaluation Center">
      <div className="space-y-5">
        {/* Configurator Bar */}
        <div className="bg-white border border-blue-200 rounded-lg p-4 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty Level</label>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as AssessmentLevel | "All")}
                className="px-3 py-2 text-xs border border-slate-300 rounded bg-white"
              >
                <option value="All">All Levels (Randomised Mixed)</option>
                <option value="Beginner">Beginner Level</option>
                <option value="Intermediate">Intermediate Level</option>
                <option value="Advanced">Advanced Level</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Module Filter</label>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded bg-white"
              >
                <option value="ALL">All 20 Modules</option>
                {GST_MODULES.map((m) => (
                  <option key={m.id} value={String(m.id)}>
                    Module {m.id}: {m.shortTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={startTest}
            className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Generate New Randomised Test
          </button>
        </div>

        {/* Grading Rubric */}
        <div className="bg-[#EBF2FA] border border-blue-200 rounded p-3 text-[11px] flex flex-wrap gap-3 justify-center font-semibold text-[#0B1E3D]">
          <span>Grading Scale:</span>
          <span className="text-emerald-800">90–100: Excellent</span>
          <span className="text-sky-800">75–89: Very Good</span>
          <span className="text-blue-800">60–74: Good</span>
          <span className="text-amber-800">40–59: Needs Improvement</span>
          <span className="text-red-800">Below 40: Requires More Practice</span>
        </div>

        {/* Test Form or Result */}
        {!result ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B1E3D]">
                    Question {idx + 1} · {q.level} · {q.type.replace("_", " ")} (Module {q.moduleId})
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                    {q.marks} Marks
                  </span>
                </div>
                <p className="text-sm text-slate-900 font-medium">{q.prompt}</p>

                {q.options ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt) => (
                      <label
                        key={opt}
                        className={`flex items-center gap-2 p-2.5 rounded border text-xs cursor-pointer ${
                          answers[q.id] === opt
                            ? "bg-[#0B1E3D] text-white border-[#0B1E3D]"
                            : "bg-slate-50 hover:bg-blue-50 border-slate-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className="accent-amber-400"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={answers[q.id] || ""}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Enter numerical value (e.g., 1800)"
                    className="w-full sm:w-72 px-3 py-2 text-sm border border-slate-300 rounded"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm px-6 py-2.5 rounded shadow cursor-pointer"
            >
              <Play className="w-4 h-4" /> {busy ? "Evaluating..." : "Submit Assessment for Instant Grading"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border-2 border-[#0B1E3D] rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase font-bold text-slate-500">Instant Evaluation Result</div>
                <div className="text-2xl font-bold text-[#0B1E3D] mt-1">
                  {result.score} / {result.maxMarks} ({result.percentage}%)
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-4 py-1.5 rounded-full border text-sm font-bold flex items-center gap-1.5 ${getGrade(result.percentage).badgeClass}`}>
                  <Award className="w-4 h-4" /> {result.grade}
                </span>
                <button
                  type="button"
                  onClick={startTest}
                  className="bg-[#0B1E3D] text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
                >
                  Take Another Test
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {result.details.map((d, i) => (
                <div
                  key={d.id}
                  className={`p-4 rounded-lg border text-xs space-y-1.5 ${
                    d.isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      {d.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-700" />
                      )}
                      Q{i + 1}: {d.prompt}
                    </span>
                    <span>
                      {d.awarded}/{d.marks}
                    </span>
                  </div>
                  <div>
                    <strong>Your Answer:</strong> {d.studentAnswer || "(Not answered)"} ·{" "}
                    <strong>Correct Answer:</strong> {d.correctAnswer}
                  </div>
                  <div className="text-slate-700">
                    <strong>Explanation:</strong> {d.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Past Assessment History */}
        {history.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase">
              Saved Assessment Attempts ({history.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Level</th>
                    <th className="p-2.5">Score</th>
                    <th className="p-2.5">Percentage</th>
                    <th className="p-2.5">Grade</th>
                    <th className="p-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="p-2.5 font-semibold">{h.level}</td>
                      <td className="p-2.5">{h.score} / {h.max_marks}</td>
                      <td className="p-2.5">{h.percentage}%</td>
                      <td className="p-2.5 font-bold">{h.grade}</td>
                      <td className="p-2.5 text-slate-500">{h.submitted_at.slice(0, 16)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
