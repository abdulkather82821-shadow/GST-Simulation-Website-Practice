"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, Lightbulb, Search } from "lucide-react";
import { GST_THEORY_CHAPTERS } from "@/lib/gst-theory";

export default function StudyTheoryBrowser({
  initialModuleId = 1,
  compact = false,
}: {
  initialModuleId?: number;
  compact?: boolean;
}) {
  const [selectedId, setSelectedId] = useState(initialModuleId);
  const [query, setQuery] = useState("");

  const filtered = GST_THEORY_CHAPTERS.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.statutoryRef.toLowerCase().includes(query.toLowerCase()) ||
      c.coreConcept.toLowerCase().includes(query.toLowerCase())
  );

  const chapter =
    GST_THEORY_CHAPTERS.find((c) => c.moduleId === selectedId) || GST_THEORY_CHAPTERS[0];

  return (
    <div className="bg-white border border-blue-200 rounded-lg overflow-hidden shadow-sm">
      <div className="bg-[#0B1E3D] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-300" />
          <div>
            <h3 className="text-sm sm:text-base font-bold">
              GST Theory & Statutory Law Study Center (20 Chapters)
            </h3>
            <p className="text-[11px] text-sky-200">
              Study CGST/IGST Act provisions & real GST Portal examples before practising on the simulation portal
            </p>
          </div>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search theory topic or section..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded bg-[#132B54] text-white placeholder-sky-300/70 border border-blue-700 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Chapter List */}
        <div
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 divide-y divide-slate-100 overflow-y-auto ${
            compact ? "max-h-[420px]" : "max-h-[560px]"
          }`}
        >
          {filtered.map((c) => {
            const active = c.moduleId === chapter.moduleId;
            return (
              <button
                key={c.moduleId}
                type="button"
                onClick={() => setSelectedId(c.moduleId)}
                className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#EBF2FA] text-[#0B1E3D] font-bold border-l-4 border-[#0B1E3D]"
                    : "hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div>{c.title}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{c.statutoryRef}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Chapter Content */}
        <div className="lg:col-span-8 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-2 py-0.5 rounded">
                {chapter.statutoryRef}
              </span>
              <h4 className="text-base sm:text-lg font-bold text-[#0B1E3D] mt-1">
                {chapter.title}
              </h4>
            </div>
            <Link
              href={`/modules/${chapter.moduleId}`}
              className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-3.5 py-2 rounded shrink-0"
            >
              Practice Module {chapter.moduleId} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#F3F7FC] border border-blue-100 rounded p-3.5">
            <div className="text-xs font-bold uppercase text-[#0B1E3D] mb-1">Core Concept</div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {chapter.coreConcept}
            </p>
          </div>

          <div>
            <div className="text-xs font-bold uppercase text-[#0B1E3D] mb-1.5">
              Key Statutory Rules & Provisions
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-800">
              {chapter.keyProvisions.map((p, i) => (
                <li key={i} className="leading-relaxed">
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-50 border border-emerald-200 rounded p-3.5 text-xs space-y-1">
            <div className="font-bold text-emerald-900 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" />
              Real GST Portal (www.gst.gov.in) Practical Example
            </div>
            <p className="text-emerald-950 leading-relaxed">{chapter.gstPortalExample}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded p-3.5 text-xs space-y-1">
            <div className="font-bold text-amber-900 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5" />
              Key Exam & Practical Tips (B.Com / M.Com / CA / CMA)
            </div>
            <ul className="list-disc pl-4 space-y-1 text-amber-950">
              {chapter.examPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
