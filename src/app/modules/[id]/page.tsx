"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpenCheck, Scale } from "lucide-react";
import PortalShell from "@/components/PortalShell";
import ModuleSimulator from "@/components/modules/ModuleSimulator";
import ExerciseEngine from "@/components/ExerciseEngine";
import { GST_MODULES } from "@/lib/gst-data";
import { GST_THEORY_CHAPTERS } from "@/lib/gst-theory";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "@/components/AuthProvider";

export default function ModuleDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const moduleId = Number(params.id) || 1;
  const mod = GST_MODULES.find((m) => m.id === moduleId) || GST_MODULES[0];
  const theory = GST_THEORY_CHAPTERS.find((t) => t.moduleId === moduleId);

  const [completedIds, setCompletedIds] = useState<number[]>([]);
  const [showTheory, setShowTheory] = useState(true);

  const loadProgress = () => {
    if (!user) return;
    apiFetch<{ submissions: { module_id: number }[] }>("/api/exercises")
      .then((d) => setCompletedIds(d.submissions.map((s) => s.module_id)))
      .catch(() => {});
  };

  useEffect(() => {
    loadProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, moduleId]);

  return (
    <PortalShell completedModuleIds={completedIds} pageTitle={mod.title}>
      {/* Module Breadcrumb & Prev/Next Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="text-xs text-slate-600">
          <Link href="/" className="text-blue-700 hover:underline">
            Dashboard
          </Link>{" "}
          / <span>{mod.category}</span> / <strong className="text-[#0B1E3D]">Module {mod.id}</strong>
        </div>

        <div className="flex items-center gap-2">
          {mod.id > 1 && (
            <Link
              href={`/modules/${mod.id - 1}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white border border-slate-300 text-xs font-semibold hover:bg-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Module {mod.id - 1}
            </Link>
          )}
          {mod.id < 20 && (
            <Link
              href={`/modules/${mod.id + 1}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0B1E3D] text-white text-xs font-semibold hover:bg-blue-900"
            >
              Module {mod.id + 1} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Overview & Statutory Note Card */}
      <div className="bg-white border border-blue-200 rounded-lg p-4 mb-5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 bg-[#EBF2FA] px-2.5 py-1 rounded">
            <Scale className="w-3.5 h-3.5" />
            {mod.statutoryRef}
          </span>
          <span className="text-xs text-slate-500 font-medium">{mod.category}</span>
        </div>

        <p className="text-sm text-slate-800">{mod.summary}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="bg-[#F3F7FC] p-3 rounded border border-blue-100">
            <div className="text-xs font-bold text-[#0B1E3D] flex items-center gap-1.5 mb-1.5">
              <BookOpenCheck className="w-4 h-4 text-blue-700" />
              Practical Learning Objectives
            </div>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
              {mod.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50/70 p-3 rounded border border-amber-200 text-xs text-amber-950">
            <div className="font-bold mb-1">Statutory vs Educational Context</div>
            <p className="leading-relaxed">{mod.statutoryNote}</p>
          </div>
        </div>
      </div>

      {/* Theory Study Section (Law + Real GST Portal Example) */}
      {theory && (
        <div className="bg-white border border-blue-200 rounded-lg overflow-hidden mb-6 shadow-2xs">
          <div className="bg-[#1A4E8A] text-white px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs sm:text-sm font-bold flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-amber-300" />
              Study Theory &amp; GST Portal Example: {theory.title}
            </span>
            <button
              type="button"
              onClick={() => setShowTheory((v) => !v)}
              className="text-xs bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded font-semibold cursor-pointer"
            >
              {showTheory ? "Hide Theory" : "Show Theory"}
            </button>
          </div>
          {showTheory && (
            <div className="p-4 space-y-3 text-xs sm:text-sm">
              <p className="text-slate-800 leading-relaxed">{theory.coreConcept}</p>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">
                {theory.keyProvisions.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
              <div className="bg-emerald-50 border border-emerald-200 rounded p-2.5 text-xs text-emerald-950">
                <strong>Real GST Portal (www.gst.gov.in) Example:</strong> {theory.gstPortalExample}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive GST Portal Simulator */}
      <div className="space-y-2 mb-6">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B1E3D]">
          Interactive Portal Simulation Workspace
        </h3>
        <ModuleSimulator moduleId={mod.id} />
      </div>

      {/* Interactive Practical Exercise Engine */}
      <ExerciseEngine moduleId={mod.id} onEvaluated={loadProgress} />
    </PortalShell>
  );
}
