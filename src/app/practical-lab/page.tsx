"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ClipboardCheck, ExternalLink } from "lucide-react";
import PortalShell from "@/components/PortalShell";
import ExerciseEngine from "@/components/ExerciseEngine";
import { GST_MODULES, MODULE_EXERCISES } from "@/lib/gst-data";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "@/components/AuthProvider";

export default function PracticalLabPage() {
  const { user } = useAuth();
  const [selectedMod, setSelectedMod] = useState<number>(4); // Default to Sri Murugan Traders example!
  const [submissions, setSubmissions] = useState<
    { module_id: number; score: number; max_marks: number }[]
  >([]);

  const loadSubs = () => {
    if (!user) return;
    apiFetch<{ submissions: { module_id: number; score: number; max_marks: number }[] }>(
      "/api/exercises"
    )
      .then((d) => setSubmissions(d.submissions))
      .catch(() => {});
  };

  useEffect(() => {
    loadSubs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const completedIds = submissions.map((s) => s.module_id);

  return (
    <PortalShell
      completedModuleIds={completedIds}
      pageTitle="Interactive Practical Exercise Lab (Modules 1–20)"
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Exercise Selector List */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden h-fit">
          <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-blue-700" />
            Select Practical Exercise ({completedIds.length}/20 Done)
          </div>
          <div className="divide-y divide-slate-100 max-h-[650px] overflow-y-auto">
            {MODULE_EXERCISES.map((ex) => {
              const sub = submissions.find((s) => s.module_id === ex.moduleId);
              const mod = GST_MODULES.find((m) => m.id === ex.moduleId);
              const active = selectedMod === ex.moduleId;
              return (
                <button
                  key={ex.moduleId}
                  type="button"
                  onClick={() => setSelectedMod(ex.moduleId)}
                  className={`w-full text-left p-3 text-xs transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                    active ? "bg-[#0B1E3D] text-white" : "hover:bg-blue-50 text-slate-800"
                  }`}
                >
                  <div>
                    <div className="font-bold">
                      Ex {ex.moduleId}: {mod?.shortTitle}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${active ? "text-sky-200" : "text-slate-500"}`}>
                      {ex.businessName} · {ex.state}
                    </div>
                  </div>
                  {sub ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500 text-white font-bold shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> {sub.score}/{sub.max_marks}
                    </span>
                  ) : (
                    <span className={`text-[10px] shrink-0 ${active ? "text-amber-300" : "text-slate-400"}`}>
                      {ex.maxMarks} Marks
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Exercise Runner */}
        <div className="xl:col-span-8 space-y-3">
          <div className="bg-white border border-blue-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-700">
              Practising <strong>Module {selectedMod}</strong> Exercise. Need the portal calculator/simulator for this topic?
            </span>
            <Link
              href={`/modules/${selectedMod}`}
              className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
            >
              Open Module {selectedMod} Simulator <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="-mt-4">
            <ExerciseEngine moduleId={selectedMod} onEvaluated={loadSubs} />
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
