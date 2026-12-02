"use client";

import React, { useState } from "react";
import { Download, Landmark, Scale, ShieldAlert } from "lucide-react";
import { formatINR, round2 } from "@/lib/gst-engine";
import { downloadReturnSummaryPdf } from "@/lib/pdf-generator";

/* ================= MODULE 14: GST AUTHORITIES ================= */
export function Module14Authorities() {
  const [selectedRole, setSelectedRole] = useState("COUNCIL");
  const authorities = [
    {
      id: "COUNCIL",
      name: "GST Council (Article 279A)",
      level: "Constitutional Apex Body",
      powers: "Recommends GST rates, exemptions, threshold limits, dispute resolution mechanism, and model GST laws.",
      members: "Union Finance Minister (Chair), Union MoS (Finance), State Finance Ministers.",
    },
    {
      id: "CBIC",
      name: "CBIC (Central Board of Indirect Taxes & Customs)",
      level: "Central Administration (Dept. of Revenue)",
      powers: "Administers CGST, IGST & Customs; issues circulars, notifications, and oversees Principal Chief Commissioners to GST Superintendents.",
      members: "Chairman & Board Members under Ministry of Finance, Govt of India.",
    },
    {
      id: "SGST",
      name: "State GST Authorities (Commercial Taxes Dept.)",
      level: "State / UT Administration",
      powers: "Administers SGST/UTGST across state jurisdictions; shares single-interface control via Section 6 Cross-Empowerment.",
      members: "State Commissioners of Commercial Taxes, Joint/Deputy Commissioners & State Tax Officers.",
    },
    {
      id: "OFFICERS",
      name: "Adjudicating, Audit & Appellate Officers",
      level: "Statutory Enforcement & Adjudication",
      powers: "Scrutiny (Sec 61), Audit (Sec 65), Inspection/Search/Seizure (Sec 67), Demand & Recovery (Sec 73/74/74A), Appeals (Sec 107 & GSTAT).",
      members: "Proper Officers empowered under Sections 3–6 of CGST/SGST Acts.",
    },
  ];
  const current = authorities.find((a) => a.id === selectedRole) || authorities[0];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {authorities.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setSelectedRole(a.id)}
            className={`p-3 rounded border text-left cursor-pointer transition-colors ${
              selectedRole === a.id
                ? "bg-[#0B1E3D] text-white border-[#0B1E3D]"
                : "bg-[#F3F7FC] text-[#0B1E3D] border-blue-200 hover:bg-blue-100"
            }`}
          >
            <div className="text-xs font-bold">{a.name}</div>
            <div className={`text-[11px] mt-1 ${selectedRole === a.id ? "text-sky-200" : "text-slate-600"}`}>
              {a.level}
            </div>
          </button>
        ))}
      </div>

      <div className="bg-[#EBF2FA] border border-blue-200 rounded-lg p-4 space-y-2 text-xs sm:text-sm">
        <div className="font-bold text-[#0B1E3D] flex items-center gap-2">
          <Landmark className="w-4 h-4 text-blue-700" />
          {current.name} — {current.level}
        </div>
        <p className="text-slate-800"><strong>Composition / Hierarchy:</strong> {current.members}</p>
        <p className="text-slate-800"><strong>Powers & Responsibilities:</strong> {current.powers}</p>
      </div>
    </div>
  );
}

/* ================= MODULE 15: GST RETURNS ================= */
export function Module15Returns() {
  const [tab, setTab] = useState<"GSTR1" | "GSTR3B" | "GSTR9">("GSTR1");
  const [b2bTaxable, setB2bTaxable] = useState(400000);
  const [b2cTaxable, setB2cTaxable] = useState(100000);
  const [rate, setRate] = useState(18);
  const [itcCgst, setItcCgst] = useState(30000);
  const [itcSgst, setItcSgst] = useState(30000);
  const [booksTurnover, setBooksTurnover] = useState(500000);

  const totalOutwardTaxable = b2bTaxable + b2cTaxable;
  const outputCgst = round2((totalOutwardTaxable * (rate / 2)) / 100);
  const outputSgst = round2((totalOutwardTaxable * (rate / 2)) / 100);
  const totalOutputTax = round2(outputCgst + outputSgst);
  const totalItc = round2(itcCgst + itcSgst);
  const cashCgst = Math.max(0, round2(outputCgst - itcCgst));
  const cashSgst = Math.max(0, round2(outputSgst - itcSgst));
  const totalCash = round2(cashCgst + cashSgst);
  const reconDiff = round2(booksTurnover - totalOutwardTaxable);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(["GSTR1", "GSTR3B", "GSTR9"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded text-xs font-bold cursor-pointer ${
                tab === t ? "bg-[#0B1E3D] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t === "GSTR1" ? "GSTR-1 (Outward)" : t === "GSTR3B" ? "GSTR-3B (Summary & Tax)" : "GSTR-9 (Annual Recon)"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            downloadReturnSummaryPdf({
              returnType: tab,
              period: "November 2026 (Simulated)",
              outwardTaxable: totalOutwardTaxable,
              outwardTax: totalOutputTax,
              eligibleItc: totalItc,
              netCashPayable: totalCash,
              rows: [
                ["GSTR-1 Table 4", "B2B Outward Taxable Supplies", `Rs. ${b2bTaxable}`],
                ["GSTR-1 Table 7", "B2C Outward Taxable Supplies", `Rs. ${b2cTaxable}`],
                ["GSTR-3B Table 3.1", "Output CGST + SGST Liability", `Rs. ${totalOutputTax}`],
                ["GSTR-3B Table 4", "Eligible ITC Claimed", `Rs. ${totalItc}`],
                ["GSTR-3B Table 6.1", "Net Tax Payable in Cash", `Rs. ${totalCash}`],
              ],
            })
          }
          className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Download Return Summary PDF
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F3F7FC] p-3 rounded border border-blue-100">
        <div>
          <label className="block text-xs font-semibold mb-1">B2B Supplies (₹)</label>
          <input type="number" value={b2bTaxable} onChange={(e) => setB2bTaxable(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">B2C Supplies (₹)</label>
          <input type="number" value={b2cTaxable} onChange={(e) => setB2cTaxable(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">GST Rate (%)</label>
          <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white">
            <option value={5}>5%</option>
            <option value={12}>12%</option>
            <option value={18}>18%</option>
            <option value={28}>28%</option>
          </select>
        </div>
      </div>

      {tab === "GSTR1" && (
        <div className="border border-slate-200 rounded overflow-hidden text-xs">
          <div className="bg-[#0B1E3D] text-white px-3 py-2 font-bold">Form GSTR-1 — Statement of Outward Supplies (Intra-state)</div>
          <div className="divide-y divide-slate-200">
            <div className="p-3 flex justify-between"><span>Table 4A: Taxable B2B Supplies</span><strong>{formatINR(b2bTaxable)}</strong></div>
            <div className="p-3 flex justify-between"><span>Table 7: Taxable B2C (Others)</span><strong>{formatINR(b2cTaxable)}</strong></div>
            <div className="p-3 flex justify-between bg-blue-50 font-bold"><span>Total Outward Taxable Value</span><span>{formatINR(totalOutwardTaxable)}</span></div>
            <div className="p-3 flex justify-between"><span>Total CGST ({rate / 2}%) + SGST ({rate / 2}%)</span><strong>{formatINR(outputCgst)} + {formatINR(outputSgst)} = {formatINR(totalOutputTax)}</strong></div>
          </div>
        </div>
      )}

      {tab === "GSTR3B" && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Eligible ITC - CGST (Table 4) (₹)</label>
              <input type="number" value={itcCgst} onChange={(e) => setItcCgst(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Eligible ITC - SGST (Table 4) (₹)</label>
              <input type="number" value={itcSgst} onChange={(e) => setItcSgst(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
          </div>
          <div className="border border-slate-200 rounded overflow-hidden">
            <div className="bg-[#0B1E3D] text-white px-3 py-2 font-bold">Form GSTR-3B — Summary Return & Payment (Table 6.1)</div>
            <div className="divide-y divide-slate-200">
              <div className="p-2.5 flex justify-between"><span>Table 3.1 Output CGST / SGST</span><strong>{formatINR(outputCgst)} / {formatINR(outputSgst)}</strong></div>
              <div className="p-2.5 flex justify-between"><span>Table 4 Eligible ITC Utilised</span><strong className="text-emerald-700">{formatINR(itcCgst)} / {formatINR(itcSgst)}</strong></div>
              <div className="p-2.5 flex justify-between bg-amber-50 font-bold"><span>Table 6.1 Net Cash Tax Payable (CGST + SGST)</span><span className="text-red-700">{formatINR(cashCgst)} + {formatINR(cashSgst)} = {formatINR(totalCash)}</span></div>
            </div>
          </div>
        </div>
      )}

      {tab === "GSTR9" && (
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Turnover as per Audited Financial Books (₹)</label>
            <input type="number" value={booksTurnover} onChange={(e) => setBooksTurnover(Number(e.target.value) || 0)} className="w-full sm:w-64 px-2.5 py-1.5 border border-slate-300 rounded" />
          </div>
          <div className={`p-3 rounded border font-medium ${reconDiff === 0 ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`}>
            {reconDiff === 0
              ? `Reconciled! Books Turnover (${formatINR(booksTurnover)}) matches GSTR-1 / GSTR-3B Turnover (${formatINR(totalOutwardTaxable)}).`
              : `Reconciliation Variance Detected: ${formatINR(Math.abs(reconDiff))} (${reconDiff > 0 ? "Unreported in GSTR-1/3B" : "Excess reported in returns"}).`}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= MODULE 16: GST ASSESSMENTS ================= */
const ASSESSMENT_CASES = [
  { id: "c1", title: "Self-Assessment (Sec 59)", desc: "Every registered person self-assesses taxes payable and furnishes a return u/s 39.", form: "GSTR-3B" },
  { id: "c2", title: "Provisional Assessment (Sec 60)", desc: "Used when taxpayer is unable to determine value or rate of tax; requests officer with bond/security.", form: "Form GST ASMT-01 / ASMT-04" },
  { id: "c3", title: "Scrutiny of Returns (Sec 61)", desc: "Proper officer scrutinizes return discrepancies and issues discrepancy notice; if unexplained, initiates Sec 65/66/73/74.", form: "Form GST ASMT-10" },
  { id: "c4", title: "Best Judgment Assessment of Non-Filers (Sec 62)", desc: "If registered person fails to file return even after notice u/s 46, officer assesses to best of judgment within 5 years.", form: "Form GST ASMT-13" },
  { id: "c5", title: "Assessment of Unregistered Persons (Sec 63)", desc: "Applied when a taxable person fails to obtain mandatory registration or whose registration was cancelled.", form: "Form GST ASMT-14 / ASMT-15" },
];

export function Module16Assessments() {
  const [active, setActive] = useState("c1");
  const cur = ASSESSMENT_CASES.find((c) => c.id === active) || ASSESSMENT_CASES[0];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {ASSESSMENT_CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActive(c.id)}
            className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
              active === c.id ? "bg-[#0B1E3D] text-white" : "bg-[#F3F7FC] text-[#0B1E3D] border border-blue-200"
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>
      <div className="bg-[#EBF2FA] border border-blue-200 rounded p-4 text-xs sm:text-sm space-y-1.5">
        <div className="font-bold text-[#0B1E3D]">{cur.title}</div>
        <p className="text-slate-800">{cur.desc}</p>
        <div className="text-xs text-blue-900 font-semibold">Key Portal Form: {cur.form}</div>
      </div>
    </div>
  );
}

/* ================= MODULE 17: GST COUNCIL ================= */
export function Module17Council() {
  const [centreVotesYes, setCentreVotesYes] = useState(true);
  const [statesYes, setStatesYes] = useState(20);
  const totalStates = 31;

  const centrePct = centreVotesYes ? 33.33 : 0;
  const statesPct = round2((statesYes / totalStates) * 66.67);
  const totalPct = round2(centrePct + statesPct);
  const passed = totalPct >= 75;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-[#0B1E3D]">
        <Scale className="w-4 h-4 text-blue-700" />
        GST Council Voting Weightage Simulator (Article 279A(9))
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F3F7FC] p-4 rounded border border-blue-100 text-xs">
        <div className="space-y-2">
          <div className="font-bold">Central Government Vote (Weightage: 1/3 = 33.33%)</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCentreVotesYes(true)}
              className={`px-3 py-1.5 rounded font-bold cursor-pointer ${centreVotesYes ? "bg-emerald-700 text-white" : "bg-white border border-slate-300"}`}
            >
              Centre Votes YES
            </button>
            <button
              type="button"
              onClick={() => setCentreVotesYes(false)}
              className={`px-3 py-1.5 rounded font-bold cursor-pointer ${!centreVotesYes ? "bg-red-700 text-white" : "bg-white border border-slate-300"}`}
            >
              Centre Votes NO
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-bold">
            States & UTs with Legislature Voting YES: {statesYes} / {totalStates} (Max Weightage: 2/3 = 66.67%)
          </div>
          <input
            type="range"
            min={0}
            max={totalStates}
            value={statesYes}
            onChange={(e) => setStatesYes(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      <div className={`p-4 rounded border flex flex-wrap items-center justify-between gap-3 ${passed ? "bg-emerald-50 border-emerald-300 text-emerald-950" : "bg-red-50 border-red-300 text-red-950"}`}>
        <div className="text-xs space-y-1">
          <div>Centre Share: <strong>{centrePct}%</strong> + States Share: <strong>{statesPct}%</strong> = Total Weighted Vote: <strong>{totalPct}%</strong></div>
          <div>Constitutional Requirement (Art. 279A(9)): Minimum <strong>75.00%</strong> (3/4th majority)</div>
        </div>
        <span className={`px-3 py-1.5 rounded text-xs font-bold ${passed ? "bg-emerald-700 text-white" : "bg-red-700 text-white"}`}>
          {passed ? "RESOLUTION PASSED" : "RESOLUTION REJECTED"}
        </span>
      </div>
    </div>
  );
}

/* ================= MODULE 18: GST-TDS & GST-TCS ================= */
export function Module18TdsTcs() {
  const [contractValue, setContractValue] = useState(400000);
  const [tdsSupplyType, setTdsSupplyType] = useState<"INTRA" | "INTER">("INTRA");
  const [ecoNetValue, setEcoNetValue] = useState(200000);
  const [tcsRate, setTcsRate] = useState(0.5);

  const tdsApplicable = contractValue > 250000;
  const tdsTotal = tdsApplicable ? round2(contractValue * 0.02) : 0;
  const tcsTotal = round2((ecoNetValue * tcsRate) / 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="text-sm font-bold text-[#0B1E3D]">GST-TDS Calculator (Section 51 · Form GSTR-7)</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="block font-semibold mb-1">Contract Value excl. GST (₹)</label>
            <input type="number" value={contractValue} onChange={(e) => setContractValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Supply Type</label>
            <select value={tdsSupplyType} onChange={(e) => setTdsSupplyType(e.target.value as "INTRA" | "INTER")} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white">
              <option value="INTRA">Intra-state (1% CGST + 1% SGST)</option>
              <option value="INTER">Inter-state (2% IGST)</option>
            </select>
          </div>
        </div>
        <div className={`p-3 rounded text-xs ${tdsApplicable ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          {tdsApplicable
            ? `Threshold > ₹2,50,000 met! Total TDS (2%): ${formatINR(tdsTotal)} (${tdsSupplyType === "INTRA" ? `CGST ${formatINR(tdsTotal / 2)} + SGST ${formatINR(tdsTotal / 2)}` : `IGST ${formatINR(tdsTotal)}`})`
            : "Contract value does not exceed ₹2,50,000 → No TDS deduction required u/s 51."}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="text-sm font-bold text-[#0B1E3D]">E-Commerce TCS Calculator (Section 52 · Form GSTR-8)</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="block font-semibold mb-1">Net Taxable Supplies (₹)</label>
            <input type="number" value={ecoNetValue} onChange={(e) => setEcoNetValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block font-semibold mb-1">TCS Rate (%)</label>
            <select value={tcsRate} onChange={(e) => setTcsRate(Number(e.target.value))} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white">
              <option value={0.5}>0.5% (Current w.e.f. 10.07.2024)</option>
              <option value={1}>1.0% (Pre-July 2024 Historical)</option>
            </select>
          </div>
        </div>
        <div className="p-3 rounded bg-[#F3F7FC] border border-blue-200 text-xs">
          Total TCS Collectible by E-Commerce Operator: <strong className="text-[#0B1E3D]">{formatINR(tcsTotal)}</strong>
        </div>
      </div>
    </div>
  );
}

/* ================= MODULE 19: GST REFUND ================= */
export function Module19Refund() {
  const [exportTurnover, setExportTurnover] = useState(3000000);
  const [totalTurnover, setTotalTurnover] = useState(5000000);
  const [netItc, setNetItc] = useState(250000);
  const [rfdArn, setRfdArn] = useState<string | null>(null);

  const maxRefund = totalTurnover > 0 ? round2((exportTurnover / totalTurnover) * netItc) : 0;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block font-semibold mb-1">Zero-Rated Export Turnover (LUT) (₹)</label>
          <input type="number" value={exportTurnover} onChange={(e) => setExportTurnover(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Adjusted Total Turnover (₹)</label>
          <input type="number" value={totalTurnover} onChange={(e) => setTotalTurnover(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Net ITC Available (₹)</label>
          <input type="number" value={netItc} onChange={(e) => setNetItc(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EBF2FA] border border-blue-200 rounded p-3 text-xs">
        <div>
          Maximum Refund Eligible under Rule 89(4): <strong className="text-base text-[#0B1E3D] ml-1">{formatINR(maxRefund)}</strong>
          <div className="text-slate-600 mt-0.5">Time Limit: 2 years from Relevant Date (Sec 54(1)) · Form GST RFD-01</div>
        </div>
        <button
          type="button"
          onClick={() => setRfdArn(`SIM-RFD-${Math.floor(10000000 + Math.random() * 89999999)}`)}
          className="bg-[#0B1E3D] hover:bg-blue-900 text-white font-semibold px-3.5 py-2 rounded cursor-pointer"
        >
          Simulate Form RFD-01 Filing
        </button>
      </div>

      {rfdArn && (
        <div className="bg-emerald-50 border border-emerald-300 rounded p-3 text-xs text-emerald-950">
          <strong>Simulated Refund ARN Generated:</strong> <span className="font-mono">{rfdArn}</span> · Pipeline: RFD-01 Filed → RFD-02 Acknowledged → RFD-04 Provisional (90%) → RFD-06 Sanction Order (Educational Sample)
        </div>
      )}
    </div>
  );
}

/* ================= MODULE 20: OFFENCES & PENALTIES ================= */
export function Module20Offences() {
  const [netCashDelayed, setNetCashDelayed] = useState(40000);
  const [daysDelayed, setDaysDelayed] = useState(30);
  const [evadedTax, setEvadedTax] = useState(50000);
  const [offenceType, setOffenceType] = useState("FAKE_INVOICE");

  const interestSec50 = Math.round((netCashDelayed * 0.18 * daysDelayed) / 365);
  const lateFeeSec47 = Math.min(5000, daysDelayed * 50); // illustrative Rs 50/day (CGST+SGST) capped
  const penaltySec122 =
    offenceType === "BONA_FIDE"
      ? Math.max(10000, Math.round(evadedTax * 0.1))
      : Math.max(20000, evadedTax);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block font-semibold mb-1">Net Cash Tax Delayed (₹)</label>
          <input type="number" value={netCashDelayed} onChange={(e) => setNetCashDelayed(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Days Delayed</label>
          <input type="number" value={daysDelayed} onChange={(e) => setDaysDelayed(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Tax Involved in Violation (₹)</label>
          <input type="number" value={evadedTax} onChange={(e) => setEvadedTax(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block font-semibold mb-1">Offence Category</label>
          <select value={offenceType} onChange={(e) => setOffenceType(e.target.value)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white">
            <option value="FAKE_INVOICE">Fake Invoice / Wrong ITC / Evasion (Sec 122(1))</option>
            <option value="BONA_FIDE">Non-Fraudulent Short Payment (Sec 73 / 122(2))</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Sec 50(1) Interest @ 18% p.a.</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(interestSec50)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Illustrative Late Fee (Sec 47)</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(lateFeeSec47)}</div>
        </div>
        <div className="bg-red-50 p-3 rounded border border-red-200">
          <div className="text-[11px] text-red-800 font-semibold">Statutory Penalty Estimate</div>
          <div className="text-base font-bold text-red-900">{formatINR(penaltySec122)}</div>
        </div>
      </div>

      <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        Educational Illustration only — actual adjudication penalties depend on notice timelines, turnover slabs, and statutory sections (Sec 73/74/74A/122).
      </div>
    </div>
  );
}
