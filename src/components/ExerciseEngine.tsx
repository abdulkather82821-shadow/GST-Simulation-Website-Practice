"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  HelpCircle,
  Lock,
  RotateCcw,
  Send,
} from "lucide-react";
import { GST_MODULES, MODULE_EXERCISES } from "@/lib/gst-data";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "./AuthProvider";
import { downloadExerciseEvaluationPdf } from "@/lib/pdf-generator";

interface MistakeItem {
  fieldKey: string;
  fieldLabel: string;
  studentValue: string;
  expectedValue: string;
  hint: string;
}

interface EvalResult {
  moduleId: number;
  score: number;
  maxMarks: number;
  correctCount?: number;
  totalFields?: number;
  isPassed: boolean;
  mistakes: MistakeItem[];
  expectedAnswers: Record<string, string | number>;
  explanation: string[];
  statutoryDistinction?: string;
}

export default function ExerciseEngine({
  moduleId,
  onEvaluated,
}: {
  moduleId: number;
  onEvaluated?: () => void;
}) {
  const { user } = useAuth();
  const exercise = MODULE_EXERCISES.find((e) => e.moduleId === moduleId);
  const modInfo = GST_MODULES.find((m) => m.id === moduleId);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluation, setEvaluation] = useState<EvalResult | null>(null);
  const [loadingPrev, setLoadingPrev] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setAnswers({});
    setEvaluation(null);
    setErrorMsg(null);
    if (!user) return;

    let cancelled = false;
    setLoadingPrev(true);
    apiFetch<{
      submission: {
        moduleId: number;
        answers: Record<string, string>;
        score: number;
        maxMarks: number;
        isPassed: boolean;
        mistakes: MistakeItem[];
        expectedAnswers: Record<string, string | number>;
        explanation: string[];
      } | null;
    }>(`/api/exercises?moduleId=${moduleId}`)
      .then((res) => {
        if (cancelled) return;
        if (res.submission) {
          const strAnswers: Record<string, string> = {};
          Object.entries(res.submission.answers || {}).forEach(([k, v]) => {
            strAnswers[k] = String(v);
          });
          setAnswers(strAnswers);
          setEvaluation({
            moduleId: res.submission.moduleId,
            score: res.submission.score,
            maxMarks: res.submission.maxMarks,
            isPassed: res.submission.isPassed,
            mistakes: res.submission.mistakes || [],
            expectedAnswers: res.submission.expectedAnswers,
            explanation: res.submission.explanation,
            statutoryDistinction: exercise?.statutoryDistinction,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingPrev(false);
      });

    return () => {
      cancelled = true;
    };
  }, [moduleId, user, exercise?.statutoryDistinction]);

  if (!exercise || !modInfo) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg("Please log in as a Student or Teacher to submit and record practical exercise marks.");
      return;
    }

    for (const f of exercise.fields) {
      if (!answers[f.key] || answers[f.key].trim() === "") {
        setErrorMsg(`Please enter a value for "${f.label}" before evaluating.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ evaluation: EvalResult }>("/api/exercises", {
        method: "POST",
        body: JSON.stringify({ moduleId, answers }),
      });
      setEvaluation(res.evaluation);
      if (onEvaluated) onEvaluated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit exercise.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAttempt = () => {
    setEvaluation(null);
    setAnswers({});
    setErrorMsg(null);
  };

  const handleDownloadPdf = () => {
    if (!evaluation) return;
    downloadExerciseEvaluationPdf({
      studentName: user?.full_name || "Guest Student",
      registerNumber: user?.register_number || "DEMO",
      moduleTitle: modInfo.title,
      exerciseTitle: exercise.title,
      score: evaluation.score,
      maxMarks: evaluation.maxMarks,
      fieldResults: exercise.fields.map((f) => {
        const studentVal = answers[f.key] ?? "";
        const expectedVal = String(evaluation.expectedAnswers[f.key] ?? "");
        const hasMistake = evaluation.mistakes.some((m) => m.fieldKey === f.key);
        return {
          label: f.label,
          studentVal,
          expectedVal,
          status: hasMistake ? "Incorrect" : "Correct",
        };
      }),
      explanation: evaluation.explanation,
    });
  };

  return (
    <section className="bg-white rounded-lg border-2 border-blue-200 shadow-sm overflow-hidden mt-6">
      <div className="bg-[#0B1E3D] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-amber-300" />
          <div>
            <h3 className="font-bold text-sm sm:text-base">{exercise.title}</h3>
            <p className="text-[11px] text-sky-200">
              {exercise.businessName} · State: {exercise.state} · Max Marks: {exercise.maxMarks}
            </p>
          </div>
        </div>
        {evaluation ? (
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              evaluation.isPassed
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            Score: {evaluation.score} / {evaluation.maxMarks}
          </span>
        ) : (
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#132B54] text-amber-200 border border-blue-700 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" />
            Solution Locked Until Attempt
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {!user && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded p-3 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <span>Sign in with a student account (e.g., <strong>student1 / pass123</strong>) to save marks & track progress.</span>
            <Link
              href="/login"
              className="bg-[#0B1E3D] text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-900"
            >
              Sign In Now
            </Link>
          </div>
        )}

        {/* 1. Business Scenario */}
        <div className="bg-[#F3F7FC] border border-blue-100 rounded-lg p-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1E3D] mb-1.5">
            1. Business Scenario
          </h4>
          <p className="text-sm text-slate-800 leading-relaxed">{exercise.scenario}</p>
        </div>

        {/* 2. Given Transaction Details */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1E3D] mb-2">
            2. Given Transaction Details
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {exercise.givenDetails.map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded px-3 py-2 shadow-2xs"
              >
                <div className="text-[11px] font-semibold text-slate-500">{item.label}</div>
                <div className="text-sm font-bold text-[#0B1E3D] mt-0.5">{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Student Data-Entry Form */}
        <form onSubmit={handleSubmit} className="border border-slate-200 rounded-lg p-4 bg-slate-50/60">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1E3D]">
                3. Student Answer Entry Form
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">{exercise.taskPrompt}</p>
            </div>
            {loadingPrev && <span className="text-xs text-blue-700">Loading saved attempt...</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exercise.fields.map((f) => {
              const isMistake = evaluation?.mistakes.some((m) => m.fieldKey === f.key);
              const isVerified = evaluation && !isMistake;
              return (
                <div key={f.key} className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    {f.label} <span className="text-red-600">*</span>
                  </label>
                  {f.type === "select" ? (
                    <select
                      value={answers[f.key] || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      className={`w-full px-3 py-2 text-sm rounded border bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                        isMistake
                          ? "border-red-500 bg-red-50"
                          : isVerified
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-slate-300"
                      }`}
                    >
                      <option value="">-- Select Answer --</option>
                      {f.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      step="any"
                      value={answers[f.key] || ""}
                      placeholder={f.placeholder || "Enter value"}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      className={`w-full px-3 py-2 text-sm rounded border bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                        isMistake
                          ? "border-red-500 bg-red-50"
                          : isVerified
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-slate-300"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {errorMsg && (
            <div className="mt-3 bg-red-50 border border-red-300 text-red-800 px-3 py-2 rounded text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting
                ? "Evaluating..."
                : evaluation
                ? "Re-submit & Evaluate"
                : "Submit & Evaluate Answer"}
            </button>

            {evaluation && (
              <>
                <button
                  type="button"
                  onClick={handleResetAttempt}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs sm:text-sm font-medium px-3.5 py-2 rounded cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear & Retry
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded cursor-pointer ml-auto"
                >
                  <Download className="w-4 h-4" />
                  Download Evaluation PDF
                </button>
              </>
            )}
          </div>
        </form>

        {/* 4. Automatic Evaluation & Mistake Identification (Only after attempt!) */}
        {evaluation && (
          <div className="space-y-4">
            <div
              className={`rounded-lg border p-4 flex flex-wrap items-center justify-between gap-3 ${
                evaluation.mistakes.length === 0
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-red-50 border-red-300 text-red-900"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {evaluation.mistakes.length === 0 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-sm">
                    {evaluation.mistakes.length === 0
                      ? "Excellent! All practical entries verified accurately."
                      : `${evaluation.mistakes.length} mistake(s) identified. Review the breakdown below and try again!`}
                  </div>
                  <div className="text-xs mt-0.5">
                    Marks Awarded: <strong>{evaluation.score}</strong> out of{" "}
                    <strong>{evaluation.maxMarks}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Mistake Identification Table */}
            {evaluation.mistakes.length > 0 && (
              <div className="border border-red-200 rounded-lg overflow-hidden">
                <div className="bg-red-100/80 px-3 py-2 text-xs font-bold text-red-900 uppercase">
                  Mistake Identification & Diagnostic Feedback
                </div>
                <div className="divide-y divide-red-100 bg-white">
                  {evaluation.mistakes.map((m) => (
                    <div key={m.fieldKey} className="p-3 text-xs space-y-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-slate-900">{m.fieldLabel}:</span>
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-mono">
                          Your entry: {m.studentValue}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono">
                          Correct answer: {m.expectedValue}
                        </span>
                      </div>
                      <p className="text-slate-700 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        {m.hint}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Statutory Solution & Step-by-Step Explanation */}
            <div className="bg-[#EBF2FA] border border-blue-200 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1E3D]">
                Official Solution & Step-by-Step Explanation
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                {evaluation.explanation.map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
              {exercise.statutoryDistinction && (
                <div className="mt-2 pt-2 border-t border-blue-200 text-[11px] text-blue-950 font-medium">
                  <strong>Statutory vs Educational Note:</strong> {exercise.statutoryDistinction}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
