"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  FileCheck2,
  Landmark,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";
import { calculateItcUtilisation, formatINR, round2 } from "@/lib/gst-engine";
import { downloadReturnSummaryPdf } from "@/lib/pdf-generator";

interface LedgerState {
  sample_gstin: string;
  trade_name: string;
  cash_igst: number;
  cash_cgst: number;
  cash_sgst: number;
  credit_igst: number;
  credit_cgst: number;
  credit_sgst: number;
}

interface FiledReturnRow {
  id: number;
  return_type: string;
  fy: string;
  period: string;
  arn: string;
  taxable_value: number;
  output_tax: number;
  itc_claimed: number;
  cash_paid: number;
  status: string;
  filed_at: string;
}

interface ChallanRow {
  id: number;
  cpin: string;
  cgst: number;
  sgst: number;
  igst: number;
  interest: number;
  late_fee: number;
  total_amount: number;
  payment_mode: string;
  status: string;
  created_at: string;
}

function GstFilingInner() {
  const { user, loginWithCredentials } = useAuth();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "challan" ? "CHALLAN" : "RETURNS";

  const [activeTab, setActiveTab] = useState<"RETURNS" | "CHALLAN" | "LEDGERS">(initialTab);
  const [fy, setFy] = useState("2026-27");
  const [quarter, setQuarter] = useState("Q3 (Oct - Dec)");
  const [period, setPeriod] = useState("November");
  const [searchedPeriod, setSearchedPeriod] = useState({ fy: "2026-27", period: "November" });

  const [ledger, setLedger] = useState<LedgerState | null>(null);
  const [returnsFiled, setReturnsFiled] = useState<FiledReturnRow[]>([]);
  const [challans, setChallans] = useState<ChallanRow[]>([]);

  // Active return form mode
  const [openForm, setOpenForm] = useState<null | "GSTR1" | "GSTR3B">(null);

  // GSTR-1 Online Form values
  const [b2bValue, setB2bValue] = useState(400000);
  const [b2cValue, setB2cValue] = useState(100000);
  const [cdnrValue, setCdnrValue] = useState(0);
  const [gstr1Rate, setGstr1Rate] = useState(18);
  const [gstr1SummaryReady, setGstr1SummaryReady] = useState(false);

  // GSTR-3B Online Form values
  const [outIgst, setOutIgst] = useState(25000);
  const [outCgst, setOutCgst] = useState(30000);
  const [outSgst, setOutSgst] = useState(20000);
  const [taxable3b, setTaxable3b] = useState(500000);

  // EVC Verification modal-like inline step
  const [evcOtp, setEvcOtp] = useState("123456");

  // PMT-06 Challan state
  const [chIgst, setChIgst] = useState(0);
  const [chCgst, setChCgst] = useState(5000);
  const [chSgst, setChSgst] = useState(5000);
  const [chInterest, setChInterest] = useState(0);
  const [chLateFee, setChLateFee] = useState(0);
  const [chMode, setChMode] = useState("E-Payment (Simulated NetBanking)");

  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadPortalData = () => {
    if (!user) return;
    apiFetch<{
      ledger: LedgerState;
      returnsFiled: FiledReturnRow[];
      challans: ChallanRow[];
    }>("/api/portal/returns")
      .then((d) => {
        setLedger(d.ledger);
        setReturnsFiled(d.returnsFiled);
        setChallans(d.challans);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadPortalData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filedGstr1 = returnsFiled.find(
    (r) => r.return_type === "GSTR-1" && r.fy === searchedPeriod.fy && r.period === searchedPeriod.period
  );
  const filedGstr3b = returnsFiled.find(
    (r) => r.return_type === "GSTR-3B" && r.fy === searchedPeriod.fy && r.period === searchedPeriod.period
  );

  const gstr1NetTaxable = round2(b2bValue + b2cValue - cdnrValue);
  const gstr1Tax = round2((gstr1NetTaxable * gstr1Rate) / 100);

  const utilPreview = ledger
    ? calculateItcUtilisation({
        itcIgst: ledger.credit_igst,
        itcCgst: ledger.credit_cgst,
        itcSgst: ledger.credit_sgst,
        outIgst,
        outCgst,
        outSgst,
      })
    : null;

  const handleFileGstr1 = async () => {
    setMsg(null);
    if (evcOtp.trim() !== "123456") {
      setMsg({ type: "err", text: "Enter simulated EVC OTP 123456 to complete educational filing." });
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ arn: string }>("/api/portal/returns", {
        method: "POST",
        body: JSON.stringify({
          action: "FILE_GSTR1",
          fy: searchedPeriod.fy,
          period: searchedPeriod.period,
          b2b: b2bValue,
          b2c: b2cValue,
          cdnr: cdnrValue,
          rate: gstr1Rate,
        }),
      });
      setMsg({
        type: "ok",
        text: `GSTR-1 for ${searchedPeriod.period} (${searchedPeriod.fy}) filed successfully! Simulated ARN: ${res.arn}`,
      });
      setOpenForm(null);
      loadPortalData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Filing failed" });
    } finally {
      setBusy(false);
    }
  };

  const handleFileGstr3b = async () => {
    setMsg(null);
    if (evcOtp.trim() !== "123456") {
      setMsg({ type: "err", text: "Enter simulated EVC OTP 123456 to authorise GSTR-3B filing." });
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ arn: string }>("/api/portal/returns", {
        method: "POST",
        body: JSON.stringify({
          action: "FILE_GSTR3B",
          fy: searchedPeriod.fy,
          period: searchedPeriod.period,
          outIgst,
          outCgst,
          outSgst,
          taxableValue: taxable3b,
        }),
      });
      setMsg({
        type: "ok",
        text: `GSTR-3B filed & tax offset posted to Electronic Ledgers! Simulated ARN: ${res.arn}`,
      });
      setOpenForm(null);
      loadPortalData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Filing failed" });
    } finally {
      setBusy(false);
    }
  };

  const handlePayChallan = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ cpin: string; total: number }>("/api/portal/returns", {
        method: "POST",
        body: JSON.stringify({
          action: "PAY_CHALLAN",
          igst: chIgst,
          cgst: chCgst,
          sgst: chSgst,
          interest: chInterest,
          late_fee: chLateFee,
          payment_mode: chMode,
        }),
      });
      setMsg({
        type: "ok",
        text: `PMT-06 Challan Paid (Simulated)! CPIN: ${res.cpin} · ${formatINR(res.total)} credited to Electronic Cash Ledger.`,
      });
      loadPortalData();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Challan payment failed" });
    } finally {
      setBusy(false);
    }
  };

  const handleResetLedgers = async () => {
    setBusy(true);
    try {
      await apiFetch("/api/portal/returns", {
        method: "POST",
        body: JSON.stringify({ action: "RESET_LEDGER" }),
      });
      setMsg({ type: "ok", text: "Practice ledgers, challans, and filed returns reset to initial state." });
      loadPortalData();
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-white border border-blue-200 rounded-lg p-6 text-center space-y-3">
        <h3 className="text-base font-bold text-[#0B1E3D]">
          Taxpayer Login Required for GST Portal Filing Practice
        </h3>
        <p className="text-xs text-slate-600 max-w-lg mx-auto">
          Sign in with your student account or use the sample taxpayer login to access the simulated Electronic Cash Ledger, Electronic Credit Ledger, PMT-06 Challans, and GSTR-1 / GSTR-3B online filing workflow.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => loginWithCredentials("student1", "pass123")}
            className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
          >
            Login as Sample Taxpayer (student1 / pass123)
          </button>
          <Link
            href="/login"
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold px-4 py-2 rounded"
          >
            Open Login Page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Authentic GST Portal Taxpayer & Breadcrumb Bar */}
      <div className="bg-white border border-slate-200 rounded shadow-2xs">
        <div className="bg-[#EBF2FA] px-4 py-2 border-b border-blue-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="text-slate-500">Dashboard &gt; Services &gt;</span>{" "}
            <strong className="text-[#0B1E3D]">
              {activeTab === "RETURNS"
                ? "Returns Dashboard (GSTR-1 / GSTR-3B)"
                : activeTab === "CHALLAN"
                ? "Payments > Create Challan (PMT-06)"
                : "Electronic Cash & Credit Ledgers"}
            </strong>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-[#0B1E3D]">
              GSTIN (Sample): {ledger?.sample_gstin || "33AABCS1429B1Z5"}
            </span>
            <button
              type="button"
              onClick={handleResetLedgers}
              disabled={busy}
              className="inline-flex items-center gap-1 text-[11px] bg-white hover:bg-slate-100 border border-slate-300 px-2 py-1 rounded font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset Practice Ledgers
            </button>
          </div>
        </div>

        {/* Electronic Ledgers Summary Strip (Just like www.gst.gov.in) */}
        {ledger && (
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-xs">
            <div className="p-3 bg-white">
              <div className="font-bold text-[#0B1E3D] uppercase text-[11px]">
                Electronic Liability Register (Simulated)
              </div>
              <div className="mt-1 text-slate-600">
                Current Pending Demand: <strong className="text-emerald-700">₹0.00</strong>
              </div>
            </div>
            <div className="p-3 bg-[#F3F7FC]/70">
              <div className="font-bold text-[#0B1E3D] uppercase text-[11px]">
                Electronic Cash Ledger
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-slate-700">
                <span>IGST: <strong>{formatINR(ledger.cash_igst)}</strong></span>
                <span>CGST: <strong>{formatINR(ledger.cash_cgst)}</strong></span>
                <span>SGST: <strong>{formatINR(ledger.cash_sgst)}</strong></span>
              </div>
            </div>
            <div className="p-3 bg-[#F3F7FC]/70">
              <div className="font-bold text-[#0B1E3D] uppercase text-[11px]">
                Electronic Credit Ledger (ITC)
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-slate-700">
                <span>IGST: <strong>{formatINR(ledger.credit_igst)}</strong></span>
                <span>CGST: <strong>{formatINR(ledger.credit_cgst)}</strong></span>
                <span>SGST: <strong>{formatINR(ledger.credit_sgst)}</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Portal Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "RETURNS" as const, label: "File Returns (GSTR-1 / GSTR-3B)", icon: FileCheck2 },
          { id: "CHALLAN" as const, label: "Create Challan (PMT-06)", icon: CreditCard },
          { id: "LEDGERS" as const, label: "Challan & Filed Return History", icon: Landmark },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-bold border cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#0B1E3D] text-white border-[#0B1E3D]"
                  : "bg-white text-[#0B1E3D] border-slate-300 hover:bg-blue-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {msg && (
        <div
          className={`p-3 rounded border text-xs font-medium flex items-center gap-2 ${
            msg.type === "ok"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* TAB 1: RETURNS DASHBOARD */}
      {activeTab === "RETURNS" && (
        <div className="space-y-4">
          {/* Period Selector Bar (Authentic gst.gov.in File Returns bar) */}
          <div className="bg-white border border-slate-200 rounded p-4">
            <div className="text-sm font-bold text-[#0B1E3D] mb-3">File Returns</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Financial Year *</label>
                <select value={fy} onChange={(e) => setFy(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
                  <option>2026-27</option>
                  <option>2025-26</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quarter *</label>
                <select value={quarter} onChange={(e) => setQuarter(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
                  <option>Q3 (Oct - Dec)</option>
                  <option>Q2 (Jul - Sep)</option>
                  <option>Q1 (Apr - Jun)</option>
                  <option>Q4 (Jan - Mar)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Period (Month) *</label>
                <select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
                  <option>October</option>
                  <option>November</option>
                  <option>December</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchedPeriod({ fy, period });
                  setOpenForm(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white font-bold px-4 py-2 rounded cursor-pointer"
              >
                <Search className="w-4 h-4" /> SEARCH
              </button>
            </div>
          </div>

          {/* GSTR-1 & GSTR-3B Cards */}
          {!openForm && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* GSTR-1 Card */}
              <div className="bg-white border border-blue-200 rounded overflow-hidden shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="bg-[#1A4E8A] text-white px-4 py-2.5 flex items-center justify-between">
                    <span className="font-bold text-sm">GSTR-1</span>
                    <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded">Outward Supplies</span>
                  </div>
                  <div className="p-4 text-xs space-y-2">
                    <p className="font-semibold text-slate-800">
                      Details of outward supplies of goods or services ({searchedPeriod.period} {searchedPeriod.fy})
                    </p>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Due Date (Illustrative):</span>
                      <strong>11th of Next Month</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Status:</span>
                      {filedGstr1 ? (
                        <span className="font-bold text-emerald-700">
                          Filed · ARN {filedGstr1.arn}
                        </span>
                      ) : (
                        <span className="font-bold text-amber-700">Not Filed</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenForm("GSTR1");
                      setGstr1SummaryReady(false);
                    }}
                    className="flex-1 bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white text-xs font-bold py-2 rounded cursor-pointer"
                  >
                    {filedGstr1 ? "VIEW / RE-FILE ONLINE" : "PREPARE ONLINE"}
                  </button>
                  {filedGstr1 && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadReturnSummaryPdf({
                          returnType: "GSTR-1 (FILED SAMPLE)",
                          period: `${filedGstr1.period} ${filedGstr1.fy}`,
                          outwardTaxable: filedGstr1.taxable_value,
                          outwardTax: filedGstr1.output_tax,
                          eligibleItc: 0,
                          netCashPayable: 0,
                          rows: [
                            ["ARN", "Simulated Acknowledgement Reference", filedGstr1.arn],
                            ["Table 4/7", "Net Outward Taxable Value", `Rs. ${filedGstr1.taxable_value}`],
                            ["Tax Liability", "Total Outward Tax Reported", `Rs. ${filedGstr1.output_tax}`],
                          ],
                        })
                      }
                      className="px-3 py-2 bg-emerald-700 text-white text-xs font-bold rounded inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  )}
                </div>
              </div>

              {/* GSTR-3B Card */}
              <div className="bg-white border border-blue-200 rounded overflow-hidden shadow-2xs flex flex-col justify-between">
                <div>
                  <div className="bg-[#1A4E8A] text-white px-4 py-2.5 flex items-center justify-between">
                    <span className="font-bold text-sm">GSTR-3B</span>
                    <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded">Monthly Return</span>
                  </div>
                  <div className="p-4 text-xs space-y-2">
                    <p className="font-semibold text-slate-800">
                      Summary return of outward supplies, ITC & tax payment ({searchedPeriod.period} {searchedPeriod.fy})
                    </p>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Due Date (Illustrative):</span>
                      <strong>20th of Next Month</strong>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-500">Status:</span>
                      {filedGstr3b ? (
                        <span className="font-bold text-emerald-700">
                          Filed · ARN {filedGstr3b.arn}
                        </span>
                      ) : (
                        <span className="font-bold text-amber-700">Not Filed</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setOpenForm("GSTR3B")}
                    className="flex-1 bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white text-xs font-bold py-2 rounded cursor-pointer"
                  >
                    {filedGstr3b ? "VIEW / RE-FILE ONLINE" : "PREPARE ONLINE"}
                  </button>
                  {filedGstr3b && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadReturnSummaryPdf({
                          returnType: "GSTR-3B (FILED SAMPLE)",
                          period: `${filedGstr3b.period} ${filedGstr3b.fy}`,
                          outwardTaxable: filedGstr3b.taxable_value,
                          outwardTax: filedGstr3b.output_tax,
                          eligibleItc: filedGstr3b.itc_claimed,
                          netCashPayable: filedGstr3b.cash_paid,
                          rows: [
                            ["ARN", "Simulated Acknowledgement Reference", filedGstr3b.arn],
                            ["Table 3.1", "Total Output Tax", `Rs. ${filedGstr3b.output_tax}`],
                            ["Table 4", "ITC Utilised from Credit Ledger", `Rs. ${filedGstr3b.itc_claimed}`],
                            ["Table 6.1", "Tax Paid via Electronic Cash Ledger", `Rs. ${filedGstr3b.cash_paid}`],
                          ],
                        })
                      }
                      className="px-3 py-2 bg-emerald-700 text-white text-xs font-bold rounded inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* GSTR-1 PREPARE ONLINE VIEW */}
          {openForm === "GSTR1" && (
            <div className="bg-white border-2 border-[#1A4E8A] rounded p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h4 className="text-sm font-bold text-[#0B1E3D]">
                  GSTR-1 — Details of outward supplies ({searchedPeriod.period} {searchedPeriod.fy})
                </h4>
                <button type="button" onClick={() => setOpenForm(null)} className="text-xs text-blue-700 font-semibold cursor-pointer">
                  ← Back to Returns Dashboard
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">4A, 4B - B2B Invoices (₹)</div>
                  <input type="number" value={b2bValue} onChange={(e) => setB2bValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">7 - B2C (Others) (₹)</div>
                  <input type="number" value={b2cValue} onChange={(e) => setB2cValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">9B - Credit Notes Less (₹)</div>
                  <input type="number" value={cdnrValue} onChange={(e) => setCdnrValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">Illustrative GST Rate (%)</div>
                  <select value={gstr1Rate} onChange={(e) => setGstr1Rate(Number(e.target.value))} className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white">
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  Net Outward Taxable Value: <strong>{formatINR(gstr1NetTaxable)}</strong> | Outward Tax Liability: <strong>{formatINR(gstr1Tax)}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setGstr1SummaryReady(true)}
                  className="bg-[#1A4E8A] text-white font-bold px-4 py-2 rounded cursor-pointer"
                >
                  GENERATE SUMMARY & PROCEED TO FILE
                </button>
              </div>

              {gstr1SummaryReady && (
                <div className="bg-emerald-50 border border-emerald-300 rounded p-4 space-y-3 text-xs">
                  <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Step 3: Verification & Simulated EVC Filing
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked />
                    I hereby solemnly affirm that this is an educational practice filing (Sample Declaration).
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <span>Simulated EVC OTP (use 123456):</span>
                    <input value={evcOtp} onChange={(e) => setEvcOtp(e.target.value)} className="px-2.5 py-1 border border-slate-300 rounded bg-white font-mono w-28" />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleFileGstr1}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-1.5 rounded cursor-pointer"
                    >
                      {busy ? "Filing..." : "FILE GSTR-1 WITH SIMULATED EVC"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GSTR-3B PREPARE ONLINE VIEW */}
          {openForm === "GSTR3B" && utilPreview && ledger && (
            <div className="bg-white border-2 border-[#1A4E8A] rounded p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h4 className="text-sm font-bold text-[#0B1E3D]">
                  GSTR-3B — Monthly Return & Tax Payment ({searchedPeriod.period} {searchedPeriod.fy})
                </h4>
                <button type="button" onClick={() => setOpenForm(null)} className="text-xs text-blue-700 font-semibold cursor-pointer">
                  ← Back to Returns Dashboard
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">3.1 Taxable Value (₹)</div>
                  <input type="number" value={taxable3b} onChange={(e) => setTaxable3b(Number(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">3.1 Output IGST (₹)</div>
                  <input type="number" value={outIgst} onChange={(e) => setOutIgst(Number(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">3.1 Output CGST (₹)</div>
                  <input type="number" value={outCgst} onChange={(e) => setOutCgst(Number(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
                <div className="border border-blue-200 rounded p-3 bg-[#F3F7FC]">
                  <div className="font-bold text-[#1A4E8A] mb-1">3.1 Output SGST (₹)</div>
                  <input type="number" value={outSgst} onChange={(e) => setOutSgst(Number(e.target.value) || 0)} className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white" />
                </div>
              </div>

              {/* 6.1 Auto Payment Offset Table */}
              <div className="border border-slate-200 rounded overflow-hidden text-xs">
                <div className="bg-[#1A4E8A] text-white px-3 py-2 font-bold">
                  6.1 Payment of Tax — Auto-Offset Using Your Electronic Credit & Cash Ledgers
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="p-2">Tax Head</th>
                      <th className="p-2">Output Liability</th>
                      <th className="p-2">Paid via ITC</th>
                      <th className="p-2">Cash Needed</th>
                      <th className="p-2">Your Cash Ledger</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="p-2 font-bold">IGST</td>
                      <td className="p-2">{formatINR(outIgst)}</td>
                      <td className="p-2 text-emerald-700">{formatINR(utilPreview.igstToIgst + utilPreview.cgstToIgst + utilPreview.sgstToIgst)}</td>
                      <td className="p-2 font-bold">{formatINR(utilPreview.cashIgst)}</td>
                      <td className="p-2">{formatINR(ledger.cash_igst)}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold">CGST</td>
                      <td className="p-2">{formatINR(outCgst)}</td>
                      <td className="p-2 text-emerald-700">{formatINR(utilPreview.igstToCgst + utilPreview.cgstToCgst)}</td>
                      <td className="p-2 font-bold">{formatINR(utilPreview.cashCgst)}</td>
                      <td className="p-2">{formatINR(ledger.cash_cgst)}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold">SGST</td>
                      <td className="p-2">{formatINR(outSgst)}</td>
                      <td className="p-2 text-emerald-700">{formatINR(utilPreview.igstToSgst + utilPreview.sgstToSgst)}</td>
                      <td className="p-2 font-bold">{formatINR(utilPreview.cashSgst)}</td>
                      <td className="p-2">{formatINR(ledger.cash_sgst)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {(utilPreview.cashIgst > ledger.cash_igst ||
                utilPreview.cashCgst > ledger.cash_cgst ||
                utilPreview.cashSgst > ledger.cash_sgst) && (
                <div className="bg-amber-50 border border-amber-300 rounded p-3 text-xs flex flex-wrap items-center justify-between gap-2 text-amber-950">
                  <span>
                    <strong>Insufficient Cash Ledger Balance!</strong> Create & pay a PMT-06 Challan to top up your Electronic Cash Ledger before filing GSTR-3B.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab("CHALLAN")}
                    className="bg-[#0B1E3D] text-white px-3 py-1.5 rounded font-bold cursor-pointer"
                  >
                    Create Challan (PMT-06) →
                  </button>
                </div>
              )}

              <div className="bg-emerald-50 border border-emerald-300 rounded p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span>Simulated EVC OTP (use 123456):</span>
                  <input value={evcOtp} onChange={(e) => setEvcOtp(e.target.value)} className="px-2.5 py-1 border border-slate-300 rounded bg-white font-mono w-28" />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleFileGstr3b}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded cursor-pointer"
                >
                  {busy ? "Filing GSTR-3B..." : "MAKE PAYMENT / POST CREDIT & FILE GSTR-3B"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PMT-06 CHALLAN */}
      {activeTab === "CHALLAN" && (
        <form onSubmit={handlePayChallan} className="bg-white border border-slate-200 rounded p-4 space-y-4">
          <div className="text-sm font-bold text-[#0B1E3D]">
            Form GST PMT-06 — Create Challan & Simulate Deposit to Electronic Cash Ledger
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">IGST Tax (₹)</label>
              <input type="number" min={0} value={chIgst} onChange={(e) => setChIgst(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">CGST Tax (₹)</label>
              <input type="number" min={0} value={chCgst} onChange={(e) => setChCgst(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">SGST Tax (₹)</label>
              <input type="number" min={0} value={chSgst} onChange={(e) => setChSgst(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Interest (₹)</label>
              <input type="number" min={0} value={chInterest} onChange={(e) => setChInterest(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Late Fee (₹)</label>
              <input type="number" min={0} value={chLateFee} onChange={(e) => setChLateFee(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs items-end">
            <div>
              <label className="block font-semibold mb-1">Payment Mode (Simulated)</label>
              <select value={chMode} onChange={(e) => setChMode(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded bg-white">
                <option>E-Payment (Simulated NetBanking)</option>
                <option>NEFT / RTGS (Simulated)</option>
                <option>Over The Counter (Simulated)</option>
              </select>
            </div>
            <div className="bg-[#F3F7FC] border border-blue-200 rounded p-2.5 flex items-center justify-between">
              <span>Total Challan Amount:</span>
              <strong className="text-base text-[#0B1E3D]">
                {formatINR(chIgst + chCgst + chSgst + chInterest + chLateFee)}
              </strong>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="bg-[#1A4E8A] hover:bg-[#0B1E3D] text-white text-xs font-bold px-5 py-2.5 rounded cursor-pointer"
          >
            {busy ? "Processing..." : "GENERATE CPIN & MAKE SIMULATED PAYMENT"}
          </button>
        </form>
      )}

      {/* TAB 3: HISTORY */}
      {activeTab === "LEDGERS" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="bg-[#EBF2FA] px-4 py-2 text-xs font-bold text-[#0B1E3D] uppercase">
              Filed Returns History ({returnsFiled.length})
            </div>
            {returnsFiled.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">No simulated returns filed yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {returnsFiled.map((r) => (
                  <div key={r.id} className="p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#0B1E3D]">{r.return_type} · {r.period} ({r.fy})</div>
                      <div className="font-mono text-[11px] text-slate-600">{r.arn}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">Tax: {formatINR(r.output_tax)}</div>
                      <div className="text-[11px] text-emerald-700">{r.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded overflow-hidden">
            <div className="bg-[#EBF2FA] px-4 py-2 text-xs font-bold text-[#0B1E3D] uppercase">
              Paid Challans (PMT-06) ({challans.length})
            </div>
            {challans.length === 0 ? (
              <p className="p-4 text-xs text-slate-500">No simulated challans paid yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {challans.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-[#0B1E3D]">{c.cpin}</div>
                      <div className="text-[11px] text-slate-500">{c.payment_mode}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{formatINR(c.total_amount)}</div>
                      <div className="text-[11px] text-emerald-700">{c.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function GstFilingPage() {
  return (
    <PortalShell pageTitle="GST Portal Returns & Challan Filing Simulator">
      <Suspense fallback={<div className="text-sm text-slate-600">Loading GST Filing Dashboard...</div>}>
        <GstFilingInner />
      </Suspense>
    </PortalShell>
  );
}
