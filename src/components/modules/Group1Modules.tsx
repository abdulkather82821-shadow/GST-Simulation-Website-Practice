"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCheck2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "@/components/AuthProvider";
import {
  calculateGst,
  formatINR,
  INDIAN_STATES,
  validatePanFormat,
} from "@/lib/gst-engine";
import { HSN_SAC_PRESETS } from "@/lib/gst-data";
import {
  downloadCalculationStatementPdf,
  downloadRegistrationPdf,
} from "@/lib/pdf-generator";

interface RegRecord {
  id: number;
  trn: string;
  arn: string | null;
  sample_gstin: string | null;
  legal_name: string;
  trade_name: string;
  pan: string;
  constitution: string;
  state_code: string;
  state_name: string;
  jurisdiction: string;
  principal_address: string;
  business_activity: string;
  bank_account: string;
  ifsc: string;
  aadhaar_verified: number;
  documents_json: string;
  status: string;
  created_at: string;
}

/* ================= MODULE 1: GST REGISTRATION ================= */
export function Module1Registration() {
  const { user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [legalName, setLegalName] = useState("Sri Murugan Electronics");
  const [tradeName, setTradeName] = useState("Murugan Digital World");
  const [pan, setPan] = useState("ABCDE1234F");
  const [constitution, setConstitution] = useState("Proprietorship");
  const [stateCode, setStateCode] = useState("33");
  const [jurisdiction, setJurisdiction] = useState("Salem Division - Range II");
  const [principalAddress, setPrincipalAddress] = useState(
    "42, Five Roads, Fairlands, Salem, Tamil Nadu - 636004"
  );
  const [businessActivity, setBusinessActivity] = useState("Retail Business");
  const [bankAccount, setBankAccount] = useState("304511998822");
  const [ifsc, setIfsc] = useState("SBIN0000912");
  const [aadhaarVerified, setAadhaarVerified] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([
    "PAN Card Copy (Simulated).pdf",
    "Electricity Bill - Principal Place (Simulated).pdf",
  ]);
  const [registrations, setRegistrations] = useState<RegRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const selectedState = INDIAN_STATES.find((s) => s.code === stateCode) || INDIAN_STATES[0];

  const loadRegs = () => {
    if (!user) return;
    apiFetch<{ registrations: RegRecord[] }>("/api/portal/registrations")
      .then((d) => setRegistrations(d.registrations))
      .catch(() => {});
  };

  useEffect(() => {
    loadRegs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSave = async (submitFinal: boolean) => {
    setStatusMsg(null);
    if (!legalName.trim() || !validatePanFormat(pan)) {
      setStatusMsg({
        type: "err",
        text: "Invalid PAN format. Enter 10 characters like ABCDE1234F and valid Legal Name.",
      });
      return;
    }
    if (!user) {
      setStatusMsg({ type: "err", text: "Please log in to save and track mock registrations." });
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ registration: RegRecord }>("/api/portal/registrations", {
        method: "POST",
        body: JSON.stringify({
          legal_name: legalName,
          trade_name: tradeName,
          pan,
          constitution,
          state_code: selectedState.code,
          state_name: selectedState.name,
          jurisdiction,
          principal_address: principalAddress,
          business_activity: businessActivity,
          bank_account: bankAccount,
          ifsc,
          aadhaar_verified: aadhaarVerified,
          documents: uploadedDocs,
          submit_final: submitFinal,
        }),
      });
      setStatusMsg({
        type: "ok",
        text: submitFinal
          ? `Mock Form REG-01 submitted! ARN: ${res.registration.arn} | Sample GSTIN: ${res.registration.sample_gstin}`
          : `Part-A Draft saved! Mock TRN generated: ${res.registration.trn}`,
      });
      loadRegs();
      if (!submitFinal) setStep(2);
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    } finally {
      setBusy(false);
    }
  };

  const handleApprovePending = async (id: number) => {
    try {
      await apiFetch("/api/portal/registrations", {
        method: "PATCH",
        body: JSON.stringify({ id }),
      });
      loadRegs();
      setStatusMsg({ type: "ok", text: "Simulated officer verification complete. Sample GSTIN issued." });
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Update failed" });
    }
  };

  return (
    <div className="space-y-5">
      {/* Step Wizard Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { n: 1 as const, label: "1. Part-A (PAN & State)" },
          { n: 2 as const, label: "2. Part-B (Business & Bank)" },
          { n: 3 as const, label: "3. Aadhaar & Docs" },
          { n: 4 as const, label: "4. Review & ARN Status" },
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => setStep(s.n)}
            className={`px-3 py-2 rounded text-xs font-semibold border text-left cursor-pointer transition-colors ${
              step === s.n
                ? "bg-[#0B1E3D] text-white border-[#0B1E3D]"
                : "bg-[#EBF2FA] text-[#0B1E3D] border-blue-200 hover:bg-blue-100"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded border text-xs font-medium flex items-center gap-2 ${
            statusMsg.type === "ok"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {statusMsg.text}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Legal Name of Business (as per PAN) *
              </label>
              <input
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Trade Name
              </label>
              <input
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Permanent Account Number (PAN) *
              </label>
              <input
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                maxLength={10}
                placeholder="ABCDE1234F"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Constitution of Business
              </label>
              <select
                value={constitution}
                onChange={(e) => setConstitution(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
              >
                <option>Proprietorship</option>
                <option>Partnership</option>
                <option>Private Limited Company</option>
                <option>Limited Liability Partnership (LLP)</option>
                <option>Hindu Undivided Family (HUF)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                State / UT
              </label>
              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.code} - {st.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jurisdiction (Range / Division)
              </label>
              <input
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleSave(false)}
                disabled={busy}
                className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                Generate Mock TRN & Proceed to Part-B
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                Next Step →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Principal Place of Business Address
              </label>
              <input
                value={principalAddress}
                onChange={(e) => setPrincipalAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nature of Business Activity
              </label>
              <select
                value={businessActivity}
                onChange={(e) => setBusinessActivity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
              >
                <option>Retail Business</option>
                <option>Wholesale Business</option>
                <option>Factory / Manufacturing</option>
                <option>Supplier of Services</option>
                <option>Works Contract / E-Commerce</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bank Account Number (Sample)
              </label>
              <input
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                IFSC Code
              </label>
              <input
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono uppercase"
              />
            </div>
            <div className="md:col-span-2 flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                Continue to Aadhaar & Docs →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#0B1E3D] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  Aadhaar Authentication Demonstration (Rule 8(4A))
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Opting for Aadhaar authentication avoids mandatory physical site verification and enables faster simulated ARN approval.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAadhaarVerified((v) => !v)}
                className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                  aadhaarVerified
                    ? "bg-emerald-600 text-white"
                    : "bg-white border border-blue-500 text-blue-800 hover:bg-blue-50"
                }`}
              >
                {aadhaarVerified ? "✓ Mock Aadhaar OTP Verified" : "Simulate Aadhaar OTP Verification"}
              </button>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-2">
                Document Upload Simulation (Do not upload sensitive personal files)
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                Attach Simulated Supporting Document
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadedDocs((prev) => [...prev, `${file.name} (Simulated)`]);
                    }
                  }}
                />
              </label>
              <ul className="mt-2 space-y-1">
                {uploadedDocs.map((d, i) => (
                  <li key={i} className="text-xs text-emerald-800 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5" /> {d}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                Review Application →
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-[#F3F7FC] p-3 rounded border border-blue-100">
              <div><strong>Legal Name:</strong> {legalName}</div>
              <div><strong>Trade Name:</strong> {tradeName}</div>
              <div><strong>PAN:</strong> {pan}</div>
              <div><strong>Constitution:</strong> {constitution}</div>
              <div><strong>State:</strong> {selectedState.name} ({selectedState.code})</div>
              <div><strong>Jurisdiction:</strong> {jurisdiction}</div>
              <div className="sm:col-span-2"><strong>Address:</strong> {principalAddress}</div>
              <div><strong>Activity:</strong> {businessActivity}</div>
              <div><strong>Bank / IFSC:</strong> {bankAccount} / {ifsc}</div>
              <div><strong>Aadhaar Auth:</strong> {aadhaarVerified ? "Verified (Simulated)" : "Not Verified"}</div>
              <div><strong>Docs Attached:</strong> {uploadedDocs.length}</div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
              >
                ← Edit Details
              </button>
              <button
                type="button"
                onClick={() => handleSave(true)}
                disabled={busy}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
              >
                Submit Mock Form REG-01 & Generate ARN
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Application Status Tracker */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase">
          Saved Mock Applications & ARN Status Tracker
        </div>
        {registrations.length === 0 ? (
          <p className="p-4 text-xs text-slate-500">
            No simulated registrations saved yet. Complete Part-A or submit Form REG-01 above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-2.5">TRN / ARN</th>
                  <th className="p-2.5">Legal Name & PAN</th>
                  <th className="p-2.5">Sample GSTIN</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td className="p-2.5 font-mono">
                      <div>{r.trn}</div>
                      {r.arn && <div className="text-[11px] text-blue-700">{r.arn}</div>}
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold">{r.legal_name}</div>
                      <div className="text-slate-500">{r.pan} · {r.state_name}</div>
                    </td>
                    <td className="p-2.5 font-mono font-bold text-[#0B1E3D]">
                      {r.sample_gstin || "Pending"}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          r.status.includes("Approved")
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-2.5 flex flex-wrap gap-1.5">
                      {!r.status.includes("Approved") && (
                        <button
                          type="button"
                          onClick={() => handleApprovePending(r.id)}
                          className="px-2 py-1 bg-blue-700 text-white rounded hover:bg-blue-800 cursor-pointer"
                        >
                          Simulate Approval
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadRegistrationPdf(r)}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= MODULE 2: SUPPLY CLASSIFICATION ================= */
const SUPPLY_SCENARIOS = [
  {
    id: "s1",
    desc: "Sale of readymade garments within Salem, Tamil Nadu",
    expected: "Taxable + Intra-state",
    options: ["Taxable + Intra-state", "Taxable + Inter-state", "Zero-rated Supply", "Non-GST Supply"],
    reason: "Readymade garments are taxable goods; supplier and recipient are in the same state (CGST + SGST).",
  },
  {
    id: "s2",
    desc: "Supply of industrial pumps from Pune (MH) to Surat (GJ)",
    expected: "Taxable + Inter-state",
    options: ["Taxable + Intra-state", "Taxable + Inter-state", "Exempt Supply", "Nil-rated Supply"],
    reason: "Movement terminates in a different state → Inter-state taxable supply attracting IGST (Sec 7 IGST Act).",
  },
  {
    id: "s3",
    desc: "Export of software services to a client in USA under LUT",
    expected: "Zero-rated Supply",
    options: ["Exempt Supply", "Nil-rated Supply", "Zero-rated Supply", "Non-GST Supply"],
    reason: "Export of goods/services u/s 16 IGST Act is Zero-rated (ITC refund allowed even without output tax).",
  },
  {
    id: "s4",
    desc: "Sale of fresh fruits and unbranded vegetables in local market",
    expected: "Exempt Supply",
    options: ["Taxable + Intra-state", "Exempt Supply", "Zero-rated Supply", "Non-GST Supply"],
    reason: "Exempted by notification u/s 11 CGST Act; no GST charged and no ITC available.",
  },
  {
    id: "s5",
    desc: "Sale of unbranded wheat / rice attracting 0% tariff rate",
    expected: "Nil-rated Supply",
    options: ["Nil-rated Supply", "Zero-rated Supply", "Non-GST Supply", "Taxable + Inter-state"],
    reason: "Tariff schedule specifies 0% tax rate (Nil-rated supply, included in exempt turnover for ITC reversal).",
  },
  {
    id: "s6",
    desc: "Sale of alcoholic liquor for human consumption",
    expected: "Non-GST Supply",
    options: ["Exempt Supply", "Nil-rated Supply", "Non-GST Supply", "Zero-rated Supply"],
    reason: "Constitutionally excluded from GST u/s 9(1) CGST Act (subject to State Excise & VAT).",
  },
];

export function Module2SupplyClassification() {
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const score = SUPPLY_SCENARIOS.filter((s) => picks[s.id] === s.expected).length;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-[#0B1E3D]">
            Interactive Supply Classification Workbench
          </h4>
          <p className="text-xs text-slate-600">
            Classify all 6 commercial transactions and verify your understanding against statutory definitions.
          </p>
        </div>
        {checked && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-900">
            Workbench Score: {score} / {SUPPLY_SCENARIOS.length}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {SUPPLY_SCENARIOS.map((sc, idx) => {
          const isCorrect = picks[sc.id] === sc.expected;
          return (
            <div key={sc.id} className="border border-slate-200 rounded p-3 bg-[#F3F7FC]/60 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-800">
                  {idx + 1}. {sc.desc}
                </span>
                <select
                  value={picks[sc.id] || ""}
                  onChange={(e) => setPicks((p) => ({ ...p, [sc.id]: e.target.value }))}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white sm:w-56"
                >
                  <option value="">-- Select Classification --</option>
                  {sc.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              {checked && (
                <div
                  className={`text-xs px-2.5 py-1.5 rounded ${
                    isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"
                  }`}
                >
                  <strong>{isCorrect ? "Correct:" : `Expected ${sc.expected}:`}</strong> {sc.reason}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          Check All Classifications
        </button>
        <button
          type="button"
          onClick={() => {
            setPicks({});
            setChecked(false);
          }}
          className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

/* ================= MODULE 3: GST RATE CALCULATOR ================= */
export function Module3RateCalculator() {
  const [description, setDescription] = useState("Electronic Networking Equipment");
  const [hsnSac, setHsnSac] = useState("8517");
  const [taxableValue, setTaxableValue] = useState<number>(50000);
  const [rate, setRate] = useState<number>(18);
  const [supplyType, setSupplyType] = useState<"INTRA" | "INTER">("INTRA");

  const result = calculateGst(taxableValue, rate, supplyType);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded p-2.5 text-xs text-blue-950">
        <strong>Educational Note:</strong> Preset rates (5%, 12%, 18%, 28%) are{" "}
        <em>illustrative practice rates</em> for classroom calculation training, not universal current tariff notifications.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Quick HSN/SAC Preset
          </label>
          <select
            onChange={(e) => {
              const found = HSN_SAC_PRESETS.find((p) => p.code === e.target.value);
              if (found) {
                setHsnSac(found.code);
                setDescription(found.description);
                setRate(found.illustrativeRate);
              }
            }}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white"
          >
            <option value="">-- Choose Sample HSN/SAC --</option>
            {HSN_SAC_PRESETS.map((p) => (
              <option key={p.code} value={p.code}>
                {p.type} {p.code} — {p.description} ({p.illustrativeRate}%)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Product / Service Description
          </label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            HSN / SAC Code
          </label>
          <input
            value={hsnSac}
            onChange={(e) => setHsnSac(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Taxable Value (₹)
          </label>
          <input
            type="number"
            min={0}
            value={taxableValue}
            onChange={(e) => setTaxableValue(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Illustrative GST Rate (%)
          </label>
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
          >
            <option value={0}>0% (Nil / Exempt Practice)</option>
            <option value={5}>5% (Illustrative Slab)</option>
            <option value={12}>12% (Illustrative Slab)</option>
            <option value={18}>18% (Illustrative Slab)</option>
            <option value={28}>28% (Illustrative Slab)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Type of Transaction
          </label>
          <select
            value={supplyType}
            onChange={(e) => setSupplyType(e.target.value as "INTRA" | "INTER")}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
          >
            <option value="INTRA">Intra-state (CGST + SGST)</option>
            <option value="INTER">Inter-state (IGST)</option>
          </select>
        </div>
      </div>

      {/* Live Output Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
        <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3">
          <div className="text-[11px] text-slate-500 font-semibold">CGST ({result.cgstRate}%)</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(result.cgst)}</div>
        </div>
        <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3">
          <div className="text-[11px] text-slate-500 font-semibold">SGST ({result.sgstRate}%)</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(result.sgst)}</div>
        </div>
        <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3">
          <div className="text-[11px] text-slate-500 font-semibold">IGST ({result.igstRate}%)</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(result.igst)}</div>
        </div>
        <div className="bg-blue-50 border border-blue-300 rounded p-3">
          <div className="text-[11px] text-blue-800 font-semibold">Total GST</div>
          <div className="text-base font-bold text-blue-950">{formatINR(result.totalGst)}</div>
        </div>
        <div className="bg-[#0B1E3D] text-white rounded p-3">
          <div className="text-[11px] text-sky-200 font-semibold">Final Invoice Value</div>
          <div className="text-base font-bold">{formatINR(result.invoiceTotal)}</div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            downloadCalculationStatementPdf({
              title: "Module 3 - GST Rate Calculation",
              description,
              hsnSac,
              supplyType: supplyType === "INTRA" ? "Intra-state (CGST + SGST)" : "Inter-state (IGST)",
              taxableValue: result.taxableValue,
              rate: result.rate,
              cgst: result.cgst,
              sgst: result.sgst,
              igst: result.igst,
              totalGst: result.totalGst,
              invoiceTotal: result.invoiceTotal,
              notes: [
                "Rates shown (5%, 12%, 18%, 28%) are illustrative practice rates.",
                "Computed automatically by GST Simulation Portal Engine.",
              ],
            })
          }
          className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Calculation Statement PDF
        </button>
      </div>
    </div>
  );
}

/* ================= MODULE 4: CGST AND SGST ================= */
export function Module4CgstSgst() {
  const [supplierState, setSupplierState] = useState("33");
  const [placeOfSupply, setPlaceOfSupply] = useState("33");
  const [taxableValue, setTaxableValue] = useState(50000);
  const [rate, setRate] = useState(18);

  const isIntra = supplierState === placeOfSupply;
  const calc = calculateGst(taxableValue, rate, isIntra ? "INTRA" : "INTER");
  const supName = INDIAN_STATES.find((s) => s.code === supplierState)?.name || "";
  const posName = INDIAN_STATES.find((s) => s.code === placeOfSupply)?.name || "";

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Supplier State
          </label>
          <select
            value={supplierState}
            onChange={(e) => setSupplierState(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} - {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Place of Supply State
          </label>
          <select
            value={placeOfSupply}
            onChange={(e) => setPlaceOfSupply(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} - {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Taxable Value (₹)
          </label>
          <input
            type="number"
            value={taxableValue}
            onChange={(e) => setTaxableValue(Number(e.target.value) || 0)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            GST Rate (%)
          </label>
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded bg-white"
          >
            <option value={5}>5%</option>
            <option value={12}>12%</option>
            <option value={18}>18%</option>
            <option value={28}>28%</option>
          </select>
        </div>
      </div>

      <div
        className={`p-3 rounded border text-xs font-medium ${
          isIntra
            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
            : "bg-amber-50 border-amber-300 text-amber-900"
        }`}
      >
        {isIntra ? (
          <span>
            <strong>Verified Intra-State Transaction:</strong> Supplier ({supName}) & Place of Supply ({posName}) are in the same state → CGST ({rate / 2}%) + SGST ({rate / 2}%) applies.
          </span>
        ) : (
          <span>
            <strong>Inter-State Alert:</strong> Supplier ({supName}) differs from Place of Supply ({posName}) → IGST ({rate}%) applies instead of CGST + SGST!
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">CGST</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(calc.cgst)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">SGST</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(calc.sgst)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">IGST</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(calc.igst)}</div>
        </div>
        <div className="bg-[#0B1E3D] text-white p-3 rounded">
          <div className="text-[11px] text-sky-200">Invoice Total</div>
          <div className="text-base font-bold">{formatINR(calc.invoiceTotal)}</div>
        </div>
      </div>
    </div>
  );
}

/* ================= MODULE 5: GOODS OR SERVICES ================= */
const GOODS_VS_SERVICES_ITEMS = [
  { id: "g1", title: "Sale of wooden & steel furniture", expected: "GOODS", code: "HSN 9403", note: "Transfer of title in movable tangible property." },
  { id: "g2", title: "Sale of electronic products (TVs, mobiles)", expected: "GOODS", code: "HSN 8517 / 8528", note: "Tangible movable goods." },
  { id: "g3", title: "Accounting & tax consultancy", expected: "SERVICES", code: "SAC 998221", note: "Professional service without transfer of goods." },
  { id: "g4", title: "Custom software development & SaaS", expected: "SERVICES", code: "SAC 998314", note: "Deemed Supply of Services under Schedule II Para 5(d)." },
  { id: "g5", title: "Freight & passenger transportation services", expected: "SERVICES", code: "SAC 9965 / 9964", note: "Transport activity is a service u/s 2(102)." },
  { id: "g6", title: "Works contract (composite building construction)", expected: "SERVICES", code: "SAC 9954", note: "Deemed Supply of Services under Schedule II Para 6(a)." },
];

export function Module5GoodsOrServices() {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [verified, setVerified] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <h4 className="text-sm font-bold text-[#0B1E3D]">
        Schedule II Interactive Classifier: Goods (HSN) vs Services (SAC)
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {GOODS_VS_SERVICES_ITEMS.map((item) => {
          const picked = choices[item.id] || "";
          const right = picked === item.expected;
          return (
            <div key={item.id} className="border border-slate-200 rounded p-3 bg-[#F3F7FC]/60 space-y-2">
              <div className="text-xs font-semibold text-slate-800">{item.title}</div>
              <div className="flex gap-2">
                {(["GOODS", "SERVICES"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setChoices((c) => ({ ...c, [item.id]: opt }))}
                    className={`flex-1 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                      picked === opt
                        ? "bg-[#0B1E3D] text-white border-[#0B1E3D]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-blue-50"
                    }`}
                  >
                    {opt === "GOODS" ? "Supply of Goods" : "Supply of Services"}
                  </button>
                ))}
              </div>
              {verified && (
                <div
                  className={`text-[11px] p-2 rounded ${
                    right ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-900"
                  }`}
                >
                  <strong>{item.expected} ({item.code}):</strong> {item.note}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setVerified(true)}
          className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          Verify Answers
        </button>
        <button
          type="button"
          onClick={() => {
            setChoices({});
            setVerified(false);
          }}
          className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
