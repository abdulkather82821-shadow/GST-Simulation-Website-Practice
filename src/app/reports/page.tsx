"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Download, FileSpreadsheet, FileText } from "lucide-react";
import PortalShell from "@/components/PortalShell";
import { useAuth } from "@/components/AuthProvider";
import { apiFetch } from "@/lib/client-api";
import { GST_MODULES, MODULE_EXERCISES } from "@/lib/gst-data";
import { calculateItcUtilisation, numberToIndianWords } from "@/lib/gst-engine";
import {
  downloadCalculationStatementPdf,
  downloadCompleteWorkbookPdf,
  downloadEwayBillPdf,
  downloadExerciseEvaluationPdf,
  downloadInvoicePdf,
  downloadPaymentStatementPdf,
  downloadPurchaseAndItcPdf,
  downloadRegistrationPdf,
  downloadReturnSummaryPdf,
  downloadStudentPerformancePdf,
} from "@/lib/pdf-generator";

export default function ReportsPage() {
  const { user } = useAuth();
  const [dashData, setDashData] = useState<{
    stats: {
      completedExercises: number;
      totalExercises: number;
      earnedMarks: number;
      possibleMaxMarks: number;
      attemptedAccuracy: number;
      grade: string;
    };
    submissions: {
      module_id: number;
      score: number;
      max_marks: number;
      answers: Record<string, string>;
      mistakes: { fieldKey: string }[];
      submitted_at: string;
    }[];
    assessments: {
      level: string;
      score: number;
      max_marks: number;
      percentage: number;
      grade: string;
      submitted_at: string;
    }[];
  } | null>(null);

  const [regs, setRegs] = useState<Parameters<typeof downloadRegistrationPdf>[0][]>([]);
  const [invoices, setInvoices] = useState<
    (Parameters<typeof downloadInvoicePdf>[0] & { items_json?: string })[]
  >([]);
  const [ewbs, setEwbs] = useState<Parameters<typeof downloadEwayBillPdf>[0][]>([]);
  const [purchases, setPurchases] = useState<Parameters<typeof downloadPurchaseAndItcPdf>[0]>([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<typeof dashData>("/api/dashboard").then(setDashData).catch(() => {});
    apiFetch<{ registrations: typeof regs }>("/api/portal/registrations")
      .then((d) => setRegs(d.registrations))
      .catch(() => {});
    apiFetch<{ invoices: typeof invoices }>("/api/portal/invoices")
      .then((d) => setInvoices(d.invoices))
      .catch(() => {});
    apiFetch<{ ewaybills: typeof ewbs }>("/api/portal/ewaybills")
      .then((d) => setEwbs(d.ewaybills))
      .catch(() => {});
    apiFetch<{ purchases: typeof purchases }>("/api/portal/purchases")
      .then((d) => setPurchases(d.purchases))
      .catch(() => {});
  }, [user]);

  const handleSampleOrLatestReg = () => {
    if (regs.length > 0) {
      downloadRegistrationPdf(regs[0]);
    } else {
      downloadRegistrationPdf({
        trn: "SIM-TRN-33104829",
        arn: "SIM-ARN-3326104829Z",
        sample_gstin: "33ABCDE1234F1Z5-SIM",
        legal_name: "Sri Murugan Traders (Sample)",
        trade_name: "Sri Murugan Electronics",
        pan: "ABCDE1234F",
        constitution: "Proprietorship",
        state_name: "Tamil Nadu",
        state_code: "33",
        jurisdiction: "Salem Division - Range II",
        principal_address: "42, Fairlands, Salem, Tamil Nadu - 636004",
        business_activity: "Retail Business",
        bank_account: "304511998822",
        ifsc: "SBIN0000912",
        aadhaar_verified: 1,
        status: "Approved (Sample GSTIN Issued)",
      });
    }
  };

  const handleSampleOrLatestInvoice = () => {
    if (invoices.length > 0) {
      const inv = invoices[0];
      downloadInvoicePdf({
        ...inv,
        items: inv.items_json ? JSON.parse(inv.items_json) : inv.items,
        amountWords: numberToIndianWords(inv.grand_total),
      });
    } else {
      downloadInvoicePdf({
        doc_type: "TAX_INVOICE",
        invoice_no: "SAMPLE-INV-001",
        invoice_date: "2026-12-02",
        supplier_name: "Sri Murugan Traders",
        supplier_gstin: "33AABCS1429B1Z5",
        supplier_state: "Tamil Nadu",
        supplier_address: "Salem, Tamil Nadu",
        customer_name: "Madurai Retail Mart",
        customer_gstin: "33AABCM7890C1Z2",
        customer_state: "Tamil Nadu",
        items: [
          {
            description: "Electronic Goods (Sample)",
            hsn: "8517",
            qty: 1,
            unitPrice: 50000,
            rate: 18,
            taxable: 50000,
            cgst: 4500,
            sgst: 4500,
            igst: 0,
            total: 59000,
          },
        ],
        taxable_total: 50000,
        cgst_total: 4500,
        sgst_total: 4500,
        igst_total: 0,
        grand_total: 59000,
        amountWords: numberToIndianWords(59000),
      });
    }
  };

  const handleSampleOrLatestEwb = () => {
    if (ewbs.length > 0) {
      downloadEwayBillPdf(ewbs[0]);
    } else {
      downloadEwayBillPdf({
        ewb_no: "SAMPLE-EWB-741025896314",
        supplier_name: "Bharat Steel Distributors",
        supplier_gstin: "20AABCB1234D1Z5",
        recipient_name: "Eastern Infra Projects",
        recipient_gstin: "19AABCE9876M1Z1",
        invoice_no: "BSD/26-27/442",
        goods_desc: "TMT Steel Rods",
        hsn_code: "7214",
        goods_value: 70800,
        transporter_name: "SafeCargo Roadlines",
        vehicle_no: "JH-01-CD-4590",
        distance_km: 450,
        transport_mode: "Road",
        validity_days: 3,
        status: "Active (Sample)",
      });
    }
  };

  const handlePerformanceReport = () => {
    downloadStudentPerformancePdf({
      fullName: user?.full_name || "Sample Student",
      registerNumber: user?.register_number || "DEMO-REG-01",
      collegeName: user?.college_name || "Commerce Training Institute",
      course: user?.course || "B.Com",
      semester: user?.semester || "Semester 5",
      completedExercises: dashData?.stats.completedExercises || 0,
      totalExercises: 20,
      earnedMarks: dashData?.stats.earnedMarks || 0,
      possibleMaxMarks: dashData?.stats.possibleMaxMarks || 200,
      accuracyPercent: dashData?.stats.attemptedAccuracy || 0,
      grade: dashData?.stats.grade || "Pending",
      submissions: (dashData?.submissions || []).map((s) => ({
        moduleId: s.module_id,
        moduleTitle: GST_MODULES.find((m) => m.id === s.module_id)?.shortTitle || `Module ${s.module_id}`,
        score: s.score,
        maxMarks: s.max_marks,
        submittedAt: s.submitted_at,
      })),
      assessments: dashData?.assessments || [],
    });
  };

  const handleEvalSample = () => {
    const sub = dashData?.submissions[0];
    const ex = MODULE_EXERCISES.find((e) => e.moduleId === (sub?.module_id || 4)) || MODULE_EXERCISES[3];
    const mod = GST_MODULES.find((m) => m.id === ex.moduleId)!;
    downloadExerciseEvaluationPdf({
      studentName: user?.full_name || "Sample Student",
      registerNumber: user?.register_number || "DEMO",
      moduleTitle: mod.title,
      exerciseTitle: ex.title,
      score: sub ? sub.score : ex.maxMarks,
      maxMarks: ex.maxMarks,
      fieldResults: ex.fields.map((f) => ({
        label: f.label,
        studentVal: sub ? String(sub.answers[f.key] ?? "") : String(ex.expectedAnswers[f.key]),
        expectedVal: String(ex.expectedAnswers[f.key]),
        status: sub && sub.mistakes.some((m) => m.fieldKey === f.key) ? "Incorrect" : "Correct",
      })),
      explanation: ex.explanation,
    });
  };

  const reportCards = [
    {
      title: "1. GST Registration Application (Form REG-01)",
      desc: regs.length > 0 ? `Uses your latest registration (${regs[0].trn})` : "Downloads sample REG-01 application",
      onClick: handleSampleOrLatestReg,
    },
    {
      title: "2. GST Tax Invoice / Bill of Supply",
      desc: invoices.length > 0 ? `Uses your latest invoice (${invoices[0].invoice_no})` : "Downloads Sri Murugan Traders sample invoice",
      onClick: handleSampleOrLatestInvoice,
    },
    {
      title: "3. GST Calculation Statement",
      desc: "Detailed intra-state / inter-state GST breakdown statement",
      onClick: () =>
        downloadCalculationStatementPdf({
          title: "Sri Murugan Traders (Tamil Nadu)",
          description: "Electronic Goods (Illustrative 18%)",
          hsnSac: "8517",
          supplyType: "Intra-state (CGST + SGST)",
          taxableValue: 50000,
          rate: 18,
          cgst: 4500,
          sgst: 4500,
          igst: 0,
          totalGst: 9000,
          invoiceTotal: 59000,
          notes: ["CGST 9% = Rs. 4,500 | SGST 9% = Rs. 4,500 | Total = Rs. 59,000"],
        }),
    },
    {
      title: "4. Purchase Register",
      desc: `${purchases.length} inward purchase invoice(s) with Section 17(5) checks`,
      onClick: () =>
        downloadPurchaseAndItcPdf(
          purchases.length > 0
            ? purchases
            : [
                {
                  vendor_name: "Apex Computers Pvt Ltd",
                  vendor_gstin: "33AABCA1234D1Z5",
                  invoice_no: "APX/26-27/104",
                  invoice_date: "2026-11-12",
                  description: "Office Desktops",
                  taxable_value: 200000,
                  gst_paid: 36000,
                  blocked_category: "NONE",
                  eligible_itc: 36000,
                },
              ],
          "PURCHASE_REGISTER"
        ),
    },
    {
      title: "5. Input Tax Credit (ITC) Statement",
      desc: "Summary of Total GST paid, Blocked ITC u/s 17(5), and Eligible ITC",
      onClick: () =>
        downloadPurchaseAndItcPdf(
          purchases.length > 0
            ? purchases
            : [
                {
                  vendor_name: "Apex Computers Pvt Ltd",
                  vendor_gstin: "33AABCA1234D1Z5",
                  invoice_no: "APX/26-27/104",
                  invoice_date: "2026-11-12",
                  description: "Office Desktops",
                  taxable_value: 200000,
                  gst_paid: 36000,
                  blocked_category: "NONE",
                  eligible_itc: 36000,
                },
              ],
          "ITC_STATEMENT"
        ),
    },
    {
      title: "6. E-Way Bill Sample (Form EWB-01)",
      desc: ewbs.length > 0 ? `Uses your latest E-Way Bill (${ewbs[0].ewb_no})` : "Downloads sample E-Way Bill PDF",
      onClick: handleSampleOrLatestEwb,
    },
    {
      title: "7. GST Return Summary (GSTR-1 / 3B)",
      desc: "Outward supplies, ITC claimed, and net cash tax summary",
      onClick: () =>
        downloadReturnSummaryPdf({
          returnType: "GSTR-3B & GSTR-1",
          period: "November 2026 (Simulated)",
          outwardTaxable: 500000,
          outwardTax: 90000,
          eligibleItc: 60000,
          netCashPayable: 30000,
          rows: [
            ["GSTR-1 Table 4", "B2B Outward Supplies", "Rs. 4,00,000.00"],
            ["GSTR-1 Table 7", "B2C Outward Supplies", "Rs. 1,00,000.00"],
            ["GSTR-3B Table 3.1", "Output Tax (CGST + SGST)", "Rs. 90,000.00"],
            ["GSTR-3B Table 4", "Eligible ITC Claimed", "Rs. 60,000.00"],
            ["GSTR-3B Table 6.1", "Net Tax Paid in Cash", "Rs. 30,000.00"],
          ],
        }),
    },
    {
      title: "8. GST Payment & ITC Utilisation Statement",
      desc: "Electronic Credit Ledger statutory offset matrix & Cash Ledger",
      onClick: () => {
        const u = calculateItcUtilisation({
          itcIgst: 40000,
          itcCgst: 15000,
          itcSgst: 15000,
          outIgst: 25000,
          outCgst: 30000,
          outSgst: 20000,
        });
        downloadPaymentStatementPdf({
          outIgst: 25000,
          outCgst: 30000,
          outSgst: 20000,
          ...u,
        });
      },
    },
    {
      title: "9. Practical Exercise Evaluation Report",
      desc: "Detailed answer verification, mistake breakdown & explanation",
      onClick: handleEvalSample,
    },
    {
      title: "10. Student Performance Report",
      desc: "Complete student marks, module completions & assessment grades",
      onClick: handlePerformanceReport,
    },
  ];

  return (
    <PortalShell pageTitle="Reports & Downloadable GST Documents (PDF)">
      <div className="space-y-5">
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs font-bold text-red-800 text-center">
          ALL GENERATED PDF DOCUMENTS ARE AUTOMATICALLY STAMPED: &ldquo;EDUCATIONAL SAMPLE – NOT VALID FOR ACTUAL GST FILING&rdquo;
        </div>

        {/* Complete Practical Training Workbook Banner */}
        <div className="bg-gradient-to-r from-[#0B1E3D] to-[#1B3A70] text-white rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 shadow">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-bold text-amber-300 uppercase flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Printable Classroom Manual (20 Modules + Answer Keys)
            </div>
            <h3 className="text-lg font-bold">GST PRACTICAL TRAINING WORKBOOK – PDF</h3>
            <p className="text-xs text-sky-100">
              Full A4 navy-blue & light-blue printable workbook containing portal mockups, all 20 GST modules, blank student answer worksheets, transaction tables, and teacher answer keys.
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadCompleteWorkbookPdf()}
            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-[#0B1E3D] font-bold text-xs sm:text-sm px-4 py-2.5 rounded shadow cursor-pointer"
          >
            <Download className="w-4 h-4" /> Download Complete Workbook PDF
          </button>
        </div>

        {/* 10 Individual Report Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {reportCards.map((c) => (
            <div
              key={c.title}
              className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-3 shadow-2xs"
            >
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#0B1E3D] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-700 shrink-0" />
                  {c.title}
                </div>
                <p className="text-xs text-slate-600">{c.desc}</p>
              </div>
              <button
                type="button"
                onClick={c.onClick}
                className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-2 rounded shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
            </div>
          ))}
        </div>

        <div className="bg-[#EBF2FA] border border-blue-200 rounded p-3 text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[#0B1E3D] font-medium">
            <FileSpreadsheet className="w-4 h-4 text-blue-700" />
            Tip: Generate custom invoices in Module 10, purchase entries in Module 7, and E-Way Bills in Module 13 to export your own records here.
          </span>
          <Link href="/modules/10" className="text-blue-700 font-bold hover:underline">
            Go to Tax Invoice Generator →
          </Link>
        </div>
      </div>
    </PortalShell>
  );
}
