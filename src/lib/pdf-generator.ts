"use client";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { GST_MODULES, MODULE_EXERCISES } from "./gst-data";

const STAMP_TEXT = "EDUCATIONAL SAMPLE - NOT VALID FOR ACTUAL GST FILING";

function pdfRs(n: number): string {
  const num = Number.isFinite(n) ? n : 0;
  return (
    "Rs. " +
    new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num)
  );
}

function addPortalHeaderAndFooter(
  doc: jsPDF,
  title: string,
  subtitle: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Top Educational Stamp Banner (Red/Amber)
  doc.setFillColor(185, 28, 28);
  doc.rect(0, 0, pageWidth, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(STAMP_TEXT, pageWidth / 2, 5.4, { align: "center" });

  // Navy Blue Portal Header
  doc.setFillColor(11, 30, 61);
  doc.rect(0, 8, pageWidth, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("GST SIMULATION PORTAL", 14, 17);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(191, 219, 254);
  doc.text("Educational GST Practical Training Environment", 14, 23);

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(title, pageWidth - 14, 17, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(subtitle, pageWidth - 14, 23, { align: "right" });

  return 36;
}

function stampAllPages(doc: jsPDF) {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(203, 213, 225);
    doc.line(14, pageHeight - 13, pageWidth - 14, pageHeight - 13);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(185, 28, 28);
    doc.text(STAMP_TEXT, 14, pageHeight - 8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 14, pageHeight - 8, {
      align: "right",
    });
  }
}

// 1. GST Registration Application PDF
export function downloadRegistrationPdf(reg: {
  trn: string;
  arn?: string | null;
  sample_gstin?: string | null;
  legal_name: string;
  trade_name: string;
  pan: string;
  constitution: string;
  state_name: string;
  state_code: string;
  jurisdiction: string;
  principal_address: string;
  business_activity: string;
  bank_account: string;
  ifsc: string;
  aadhaar_verified: number | boolean;
  status: string;
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "FORM GST REG-01 (SAMPLE)",
    `TRN: ${reg.trn}`
  );

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("GST Registration Application Summary", 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [["Field", "Applicant Details"]],
    body: [
      ["Temporary Reference Number (TRN)", reg.trn],
      ["Application Reference Number (ARN)", reg.arn || "Pending Submission"],
      ["Sample GSTIN Issued", reg.sample_gstin || "Not yet issued"],
      ["Application Status", reg.status],
      ["Legal Name of Business", reg.legal_name],
      ["Trade Name", reg.trade_name],
      ["PAN", reg.pan],
      ["Constitution of Business", reg.constitution],
      ["State & Jurisdiction", `${reg.state_name} (${reg.state_code}) - ${reg.jurisdiction}`],
      ["Principal Place of Business", reg.principal_address],
      ["Nature of Business Activity", reg.business_activity],
      ["Bank Account / IFSC", `${reg.bank_account} / ${reg.ifsc}`],
      ["Aadhaar Authentication", reg.aadhaar_verified ? "Verified (Simulated)" : "Pending"],
    ],
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9 },
  });

  stampAllPages(doc);
  doc.save(`GST-Registration-${reg.trn}.pdf`);
}

// 2. GST Tax Invoice / Bill of Supply PDF
export function downloadInvoicePdf(inv: {
  doc_type: string;
  invoice_no: string;
  invoice_date: string;
  supplier_name: string;
  supplier_gstin: string;
  supplier_state: string;
  supplier_address: string;
  customer_name: string;
  customer_gstin: string;
  customer_state: string;
  items: {
    description: string;
    hsn: string;
    qty: number;
    unitPrice: number;
    rate: number;
    taxable: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
  }[];
  taxable_total: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  grand_total: number;
  amountWords?: string;
}) {
  const doc = new jsPDF();
  const title =
    inv.doc_type === "BILL_OF_SUPPLY" ? "BILL OF SUPPLY (SAMPLE)" : "TAX INVOICE (SAMPLE)";
  let y = addPortalHeaderAndFooter(doc, title, `No: ${inv.invoice_no}`);

  autoTable(doc, {
    startY: y,
    body: [
      [
        `Supplier:\n${inv.supplier_name}\nGSTIN: ${inv.supplier_gstin || "N/A"}\nState: ${inv.supplier_state}\n${inv.supplier_address}`,
        `Recipient / Customer:\n${inv.customer_name}\nGSTIN: ${inv.customer_gstin || "Unregistered"}\nPlace of Supply: ${inv.customer_state}\nInvoice Date: ${inv.invoice_date}`,
      ],
    ],
    styles: { fontSize: 9, cellPadding: 4 },
    theme: "grid",
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  autoTable(doc, {
    startY: y,
    head: [["#", "Description", "HSN/SAC", "Qty", "Rate", "Taxable", "GST%", "CGST", "SGST", "IGST", "Total"]],
    body: inv.items.map((it, idx) => [
      String(idx + 1),
      it.description,
      it.hsn,
      String(it.qty),
      pdfRs(it.unitPrice),
      pdfRs(it.taxable),
      `${it.rate}%`,
      pdfRs(it.cgst),
      pdfRs(it.sgst),
      pdfRs(it.igst),
      pdfRs(it.total),
    ]),
    headStyles: { fillColor: [11, 30, 61], fontSize: 7.5 },
    styles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  autoTable(doc, {
    startY: y,
    body: [
      ["Total Taxable Value", pdfRs(inv.taxable_total)],
      ["Total CGST", pdfRs(inv.cgst_total)],
      ["Total SGST", pdfRs(inv.sgst_total)],
      ["Total IGST", pdfRs(inv.igst_total)],
      ["Grand Invoice Total", pdfRs(inv.grand_total)],
      ["Amount in Words", inv.amountWords || ""],
    ],
    styles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [239, 246, 255] } },
  });

  stampAllPages(doc);
  doc.save(`Sample-${inv.doc_type}-${inv.invoice_no}.pdf`);
}

// 3. GST Calculation Statement PDF
export function downloadCalculationStatementPdf(calc: {
  title: string;
  description: string;
  hsnSac: string;
  supplyType: string;
  taxableValue: number;
  rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  invoiceTotal: number;
  notes?: string[];
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "GST CALCULATION STATEMENT",
    calc.title
  );

  autoTable(doc, {
    startY: y,
    head: [["Particulars", "Value"]],
    body: [
      ["Product / Service Description", calc.description],
      ["HSN / SAC Code", calc.hsnSac || "N/A"],
      ["Type of Supply", calc.supplyType],
      ["Taxable Value", pdfRs(calc.taxableValue)],
      ["Illustrative GST Rate", `${calc.rate}%`],
      ["CGST", pdfRs(calc.cgst)],
      ["SGST / UTGST", pdfRs(calc.sgst)],
      ["IGST", pdfRs(calc.igst)],
      ["Total GST Amount", pdfRs(calc.totalGst)],
      ["Final Invoice Value", pdfRs(calc.invoiceTotal)],
    ],
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9.5 },
  });

  if (calc.notes && calc.notes.length > 0) {
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("Working Notes:", 14, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    calc.notes.forEach((n) => {
      doc.text(`- ${n}`, 14, y);
      y += 5;
    });
  }

  stampAllPages(doc);
  doc.save(`GST-Calculation-Statement.pdf`);
}

// 4 & 5. Purchase Register & ITC Statement PDF
export function downloadPurchaseAndItcPdf(
  purchases: {
    vendor_name: string;
    vendor_gstin: string;
    invoice_no: string;
    invoice_date: string;
    description: string;
    taxable_value: number;
    gst_paid: number;
    blocked_category: string;
    eligible_itc: number;
  }[],
  mode: "PURCHASE_REGISTER" | "ITC_STATEMENT"
) {
  const doc = new jsPDF("l");
  const title =
    mode === "PURCHASE_REGISTER"
      ? "INWARD PURCHASE REGISTER (SAMPLE)"
      : "INPUT TAX CREDIT (ITC) STATEMENT";
  let y = addPortalHeaderAndFooter(doc, title, `Entries: ${purchases.length}`);

  const totalTaxable = purchases.reduce((a, p) => a + p.taxable_value, 0);
  const totalGst = purchases.reduce((a, p) => a + p.gst_paid, 0);
  const totalEligible = purchases.reduce((a, p) => a + p.eligible_itc, 0);
  const totalBlocked = totalGst - totalEligible;

  autoTable(doc, {
    startY: y,
    head: [
      [
        "Vendor",
        "GSTIN",
        "Invoice No",
        "Date",
        "Description",
        "Taxable Value",
        "GST Paid",
        "Sec 17(5) / Rule Check",
        "Eligible ITC",
      ],
    ],
    body: purchases.map((p) => [
      p.vendor_name,
      p.vendor_gstin,
      p.invoice_no,
      p.invoice_date,
      p.description,
      pdfRs(p.taxable_value),
      pdfRs(p.gst_paid),
      p.blocked_category === "NONE" ? "Eligible" : `Blocked (${p.blocked_category})`,
      pdfRs(p.eligible_itc),
    ]),
    headStyles: { fillColor: [11, 30, 61], fontSize: 8 },
    styles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  autoTable(doc, {
    startY: y,
    body: [
      ["Total Taxable Purchases", pdfRs(totalTaxable)],
      ["Total GST Paid on Purchases", pdfRs(totalGst)],
      ["Total Blocked / Ineligible ITC", pdfRs(totalBlocked)],
      ["Net Eligible ITC Claimable", pdfRs(totalEligible)],
    ],
    styles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [239, 246, 255] } },
  });

  stampAllPages(doc);
  doc.save(`${mode === "PURCHASE_REGISTER" ? "Purchase-Register" : "ITC-Statement"}.pdf`);
}

// 6. E-Way Bill Sample PDF
export function downloadEwayBillPdf(ewb: {
  ewb_no: string;
  supplier_name: string;
  supplier_gstin: string;
  recipient_name: string;
  recipient_gstin: string;
  invoice_no: string;
  goods_desc: string;
  hsn_code: string;
  goods_value: number;
  transporter_name: string;
  vehicle_no: string;
  distance_km: number;
  transport_mode: string;
  validity_days: number;
  status: string;
  created_at?: string;
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "SAMPLE E-WAY BILL (FORM EWB-01)",
    ewb.ewb_no
  );

  autoTable(doc, {
    startY: y,
    head: [["Part-A & Part-B E-Way Bill Details", "Values"]],
    body: [
      ["Sample E-Way Bill Number", ewb.ewb_no],
      ["Status", ewb.status],
      ["Supplier (Consignor)", `${ewb.supplier_name} (${ewb.supplier_gstin})`],
      ["Recipient (Consignee)", `${ewb.recipient_name} (${ewb.recipient_gstin})`],
      ["Document / Invoice Number", ewb.invoice_no],
      ["Goods Description & HSN", `${ewb.goods_desc} (HSN: ${ewb.hsn_code})`],
      ["Consignment Value", pdfRs(ewb.goods_value)],
      ["Transport Mode", ewb.transport_mode],
      ["Transporter", ewb.transporter_name],
      ["Vehicle Number (Part-B)", ewb.vehicle_no],
      ["Approx. Distance", `${ewb.distance_km} km`],
      ["Estimated Validity (Rule 138)", `${ewb.validity_days} Day(s)`],
    ],
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9.5 },
  });

  stampAllPages(doc);
  doc.save(`${ewb.ewb_no}.pdf`);
}

// 7. GST Return Summary PDF
export function downloadReturnSummaryPdf(ret: {
  returnType: string;
  period: string;
  outwardTaxable: number;
  outwardTax: number;
  eligibleItc: number;
  netCashPayable: number;
  rows: [string, string, string][];
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    `GST RETURN SUMMARY - ${ret.returnType}`,
    `Period: ${ret.period}`
  );

  autoTable(doc, {
    startY: y,
    head: [["Table / Section", "Description", "Amount"]],
    body: ret.rows,
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9 },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  autoTable(doc, {
    startY: y,
    body: [
      ["Total Outward Taxable Value", pdfRs(ret.outwardTaxable)],
      ["Total Output Tax Liability", pdfRs(ret.outwardTax)],
      ["Eligible ITC Utilised", pdfRs(ret.eligibleItc)],
      ["Net Tax Payable in Cash", pdfRs(ret.netCashPayable)],
    ],
    styles: { fontSize: 9.5 },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [239, 246, 255] } },
  });

  stampAllPages(doc);
  doc.save(`GST-Return-Summary-${ret.returnType}.pdf`);
}

// 8. GST Payment / Credit Utilisation Statement PDF
export function downloadPaymentStatementPdf(stmt: {
  outIgst: number;
  outCgst: number;
  outSgst: number;
  igstToIgst: number;
  igstToCgst: number;
  igstToSgst: number;
  cgstToCgst: number;
  cgstToIgst: number;
  sgstToSgst: number;
  sgstToIgst: number;
  cashIgst: number;
  cashCgst: number;
  cashSgst: number;
  totalCashPayable: number;
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "GST PAYMENT & ITC UTILISATION STATEMENT",
    "Electronic Credit & Cash Ledger Simulation"
  );

  autoTable(doc, {
    startY: y,
    head: [
      [
        "Output Head",
        "Tax Payable",
        "Paid via IGST ITC",
        "Paid via CGST ITC",
        "Paid via SGST ITC",
        "Cash Payable",
      ],
    ],
    body: [
      [
        "IGST",
        pdfRs(stmt.outIgst),
        pdfRs(stmt.igstToIgst),
        pdfRs(stmt.cgstToIgst),
        pdfRs(stmt.sgstToIgst),
        pdfRs(stmt.cashIgst),
      ],
      [
        "CGST",
        pdfRs(stmt.outCgst),
        pdfRs(stmt.igstToCgst),
        pdfRs(stmt.cgstToCgst),
        "Rs. 0.00 (Not Allowed)",
        pdfRs(stmt.cashCgst),
      ],
      [
        "SGST",
        pdfRs(stmt.outSgst),
        pdfRs(stmt.igstToSgst),
        "Rs. 0.00 (Not Allowed)",
        pdfRs(stmt.sgstToSgst),
        pdfRs(stmt.cashSgst),
      ],
      [
        "TOTAL CASH LIABILITY",
        "",
        "",
        "",
        "",
        pdfRs(stmt.totalCashPayable),
      ],
    ],
    headStyles: { fillColor: [11, 30, 61], fontSize: 8.5 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 8.5 },
  });

  stampAllPages(doc);
  doc.save("GST-Payment-Utilisation-Statement.pdf");
}

// 9. Practical Exercise Evaluation PDF
export function downloadExerciseEvaluationPdf(evalData: {
  studentName: string;
  registerNumber: string;
  moduleTitle: string;
  exerciseTitle: string;
  score: number;
  maxMarks: number;
  fieldResults: {
    label: string;
    studentVal: string;
    expectedVal: string;
    status: string;
  }[];
  explanation: string[];
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "PRACTICAL EXERCISE EVALUATION REPORT",
    `${evalData.studentName} (${evalData.registerNumber})`
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(evalData.exerciseTitle, 14, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(`Module: ${evalData.moduleTitle}   |   Score Awarded: ${evalData.score} / ${evalData.maxMarks}`, 14, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [["Parameter", "Student Entry", "Expected Solution", "Result"]],
    body: evalData.fieldResults.map((r) => [
      r.label,
      r.studentVal,
      r.expectedVal,
      r.status,
    ]),
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9 },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("Statutory Solution & Explanation:", 14, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  evalData.explanation.forEach((line) => {
    const split = doc.splitTextToSize(line, 180);
    doc.text(split, 14, y);
    y += split.length * 4.5 + 1;
  });

  stampAllPages(doc);
  doc.save(`Exercise-Evaluation-${evalData.registerNumber}.pdf`);
}

// 10. Student Performance Report PDF
export function downloadStudentPerformancePdf(report: {
  fullName: string;
  registerNumber: string;
  collegeName: string;
  course: string;
  semester: string;
  completedExercises: number;
  totalExercises: number;
  earnedMarks: number;
  possibleMaxMarks: number;
  accuracyPercent: number;
  grade: string;
  submissions: {
    moduleId: number;
    moduleTitle: string;
    score: number;
    maxMarks: number;
    submittedAt: string;
  }[];
  assessments: {
    level: string;
    score: number;
    max_marks: number;
    percentage: number;
    grade: string;
    submitted_at: string;
  }[];
}) {
  const doc = new jsPDF();
  let y = addPortalHeaderAndFooter(
    doc,
    "STUDENT PERFORMANCE REPORT",
    `Reg No: ${report.registerNumber}`
  );

  autoTable(doc, {
    startY: y,
    body: [
      ["Student Name", report.fullName, "Register Number", report.registerNumber],
      ["College", report.collegeName, "Course & Semester", `${report.course} (${report.semester})`],
      [
        "Practical Exercises Completed",
        `${report.completedExercises} / ${report.totalExercises}`,
        "Total Marks Earned",
        `${report.earnedMarks} / ${report.possibleMaxMarks}`,
      ],
      [
        "Attempted Accuracy",
        `${report.accuracyPercent}%`,
        "Overall Grade",
        report.grade,
      ],
    ] as unknown as string[][],
    styles: { fontSize: 8.5 },
    theme: "grid",
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Module-Wise Practical Submissions", 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    head: [["Mod #", "Module Title", "Score", "Max Marks", "Submitted On"]],
    body:
      report.submissions.length > 0
        ? report.submissions.map((s) => [
            String(s.moduleId),
            s.moduleTitle,
            String(s.score),
            String(s.maxMarks),
            s.submittedAt.slice(0, 16),
          ])
        : [["-", "No practical exercises submitted yet", "-", "-", "-"]],
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 8.5 },
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Assessment Attempts", 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    head: [["Level", "Score", "Percentage", "Grade", "Date"]],
    body:
      report.assessments.length > 0
        ? report.assessments.map((a) => [
            a.level,
            `${a.score}/${a.max_marks}`,
            `${a.percentage}%`,
            a.grade,
            a.submitted_at.slice(0, 16),
          ])
        : [["-", "No assessment tests completed yet", "-", "-", "-"]],
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 8.5 },
  });

  stampAllPages(doc);
  doc.save(`Student-Performance-Report-${report.registerNumber}.pdf`);
}

// 11. Class-Wise Teacher Report PDF
export function downloadClassPerformancePdf(
  students: {
    full_name: string;
    register_number: string;
    course: string;
    completedCount: number;
    totalExercises: number;
    earnedMarks: number;
    totalPossibleMarks: number;
    averageAccuracy: number;
  }[]
) {
  const doc = new jsPDF("l");
  let y = addPortalHeaderAndFooter(
    doc,
    "CLASS-WISE GST PRACTICAL PERFORMANCE REPORT",
    `Total Students: ${students.length}`
  );

  autoTable(doc, {
    startY: y,
    head: [
      [
        "Reg No",
        "Student Name",
        "Course",
        "Completed Modules",
        "Earned Marks",
        "Attempted Accuracy",
      ],
    ],
    body: students.map((s) => [
      s.register_number,
      s.full_name,
      s.course,
      `${s.completedCount} / ${s.totalExercises}`,
      `${s.earnedMarks} / ${s.totalPossibleMarks}`,
      `${s.averageAccuracy}%`,
    ]),
    headStyles: { fillColor: [11, 30, 61] },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    styles: { fontSize: 9 },
  });

  stampAllPages(doc);
  doc.save("Class-Wise-GST-Performance-Report.pdf");
}

// 12. Complete GST PRACTICAL TRAINING WORKBOOK – PDF (Alternative / Offline Workbook)
export function downloadCompleteWorkbookPdf() {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Cover Page
  doc.setFillColor(11, 30, 61);
  doc.rect(0, 0, pageWidth, 297, "F");

  doc.setFillColor(185, 28, 28);
  doc.rect(14, 18, pageWidth - 28, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(STAMP_TEXT, pageWidth / 2, 25.5, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(26);
  doc.text("GST PRACTICAL TRAINING", pageWidth / 2, 78, { align: "center" });
  doc.text("WORKBOOK", pageWidth / 2, 92, { align: "center" });

  doc.setFontSize(12);
  doc.setTextColor(191, 219, 254);
  doc.text(
    "Comprehensive 20-Module Interactive Student Manual & Answer Key",
    pageWidth / 2,
    110,
    { align: "center" }
  );
  doc.text(
    "For B.Com, M.Com, CA, CMA & Commerce Practical Training",
    pageWidth / 2,
    120,
    { align: "center" }
  );

  doc.setFillColor(239, 246, 255);
  doc.roundedRect(24, 150, pageWidth - 48, 70, 3, 3, "F");
  doc.setTextColor(11, 30, 61);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("STUDENT RECORD DETAILS", 34, 165);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Student Name: ____________________________________________", 34, 180);
  doc.text("Register Number: ___________________  Course / Sem: __________", 34, 193);
  doc.text("Institution: ______________________________________________", 34, 206);

  // Module Pages (1 to 20)
  GST_MODULES.forEach((mod) => {
    doc.addPage();
    let y = addPortalHeaderAndFooter(
      doc,
      `WORKBOOK - MODULE ${mod.id}`,
      mod.statutoryRef
    );

    // Mock Portal Strip
    doc.setFillColor(235, 242, 250);
    doc.rect(14, y, pageWidth - 28, 16, "F");
    doc.setDrawColor(147, 197, 253);
    doc.rect(14, y, pageWidth - 28, 16, "S");
    doc.setTextColor(11, 30, 61);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.text(mod.title, 18, y + 6.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const sumLines = doc.splitTextToSize(mod.summary, pageWidth - 36);
    doc.text(sumLines.slice(0, 2), 18, y + 12);
    y += 22;

    const ex = MODULE_EXERCISES.find((e) => e.moduleId === mod.id);
    if (ex) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(ex.title, 14, y);
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      const scenLines = doc.splitTextToSize(`Scenario: ${ex.scenario}`, pageWidth - 28);
      doc.text(scenLines, 14, y);
      y += scenLines.length * 4.2 + 3;

      autoTable(doc, {
        startY: y,
        head: [["Given Transaction Parameter", "Value"]],
        body: ex.givenDetails.map((g) => [g.label, g.value]),
        headStyles: { fillColor: [11, 30, 61], fontSize: 8 },
        styles: { fontSize: 8 },
        alternateRowStyles: { fillColor: [239, 246, 255] },
      });

      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

      // Blank Student Worksheet Table
      autoTable(doc, {
        startY: y,
        head: [["Student Worksheet Field", "Student Answer (Blank Space)", "Marks"]],
        body: ex.fields.map((f) => [f.label, "____________________________", "   /   "]),
        headStyles: { fillColor: [30, 64, 175], fontSize: 8 },
        styles: { fontSize: 8.5, cellPadding: 4 },
      });
    }
  });

  // Answer Keys & Teacher Evaluation Sheet Page
  doc.addPage();
  let y = addPortalHeaderAndFooter(
    doc,
    "ANSWER KEY & TEACHER EVALUATION",
    "Modules 1 to 20"
  );

  autoTable(doc, {
    startY: y,
    head: [["Mod", "Exercise Title", "Key Answers", "Max Marks"]],
    body: MODULE_EXERCISES.map((ex) => [
      String(ex.moduleId),
      ex.title.replace(/^Practical Exercise \d+:\s*/, ""),
      Object.entries(ex.expectedAnswers)
        .map(([k, v]) => `${ex.fieldLabels[k] || k}: ${v}`)
        .join(" | "),
      String(ex.maxMarks),
    ]),
    headStyles: { fillColor: [11, 30, 61], fontSize: 8 },
    styles: { fontSize: 7.5 },
    alternateRowStyles: { fillColor: [239, 246, 255] },
  });

  stampAllPages(doc);
  doc.save("GST-Practical-Training-Workbook.pdf");
}
