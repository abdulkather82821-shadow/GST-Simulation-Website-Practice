export type AssessmentLevel = "Beginner" | "Intermediate" | "Advanced";
export type QuestionType = "MCQ" | "NUMERICAL" | "CASE_STUDY";

export interface AssessmentQuestion {
  id: string;
  moduleId: number;
  level: AssessmentLevel;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  numericTolerance?: number;
  marks: number;
  explanation: string;
}

export const ASSESSMENT_BANK: AssessmentQuestion[] = [
  // BEGINNER
  {
    id: "B01",
    moduleId: 1,
    level: "Beginner",
    type: "MCQ",
    prompt: "Which form is used to apply for fresh GST Registration on the portal?",
    options: ["Form GST REG-01", "Form GSTR-3B", "Form GST RFD-01", "Form GST PMT-06"],
    correctAnswer: "Form GST REG-01",
    marks: 5,
    explanation: "Fresh registration is filed in Form GST REG-01 (Part A for TRN and Part B for business details).",
  },
  {
    id: "B02",
    moduleId: 4,
    level: "Beginner",
    type: "NUMERICAL",
    prompt: "An intra-state sale in Tamil Nadu has a taxable value of ₹20,000 at 18% GST (illustrative). What is the CGST amount (in ₹)?",
    correctAnswer: "1800",
    numericTolerance: 0.5,
    marks: 5,
    explanation: "Intra-state 18% splits equally into 9% CGST and 9% SGST. 9% of ₹20,000 = ₹1,800.",
  },
  {
    id: "B03",
    moduleId: 5,
    level: "Beginner",
    type: "MCQ",
    prompt: "Under GST, Accounting Consultancy and Software Development Services are classified using:",
    options: ["SAC (Service Accounting Code)", "HSN (Harmonised System of Nomenclature) only", "PAN Code", "TAN Code"],
    correctAnswer: "SAC (Service Accounting Code)",
    marks: 5,
    explanation: "Services are classified under SAC (6-digit codes beginning with 99), while Goods use HSN.",
  },
  {
    id: "B04",
    moduleId: 2,
    level: "Beginner",
    type: "MCQ",
    prompt: "Which of the following is currently a Non-GST supply under Section 9(2) of the CGST Act?",
    options: ["Motor spirit (Petrol)", "Packaged biscuits", "Accounting software", "Cotton shirts"],
    correctAnswer: "Motor spirit (Petrol)",
    marks: 5,
    explanation: "Petroleum crude, high-speed diesel, motor spirit (petrol), natural gas, and ATF are Non-GST supplies until notified by the GST Council.",
  },
  {
    id: "B05",
    moduleId: 10,
    level: "Beginner",
    type: "MCQ",
    prompt: "A registered Regular dealer selling ONLY exempted goods must issue a:",
    options: ["Bill of Supply", "Tax Invoice", "Debit Note", "Refund Voucher"],
    correctAnswer: "Bill of Supply",
    marks: 5,
    explanation: "Under Section 31(3)(c), a registered person supplying exempted goods/services or paying tax under Composition Scheme issues a Bill of Supply.",
  },
  {
    id: "B06",
    moduleId: 17,
    level: "Beginner",
    type: "MCQ",
    prompt: "Which Constitutional Article establishes the Goods and Services Tax (GST) Council?",
    options: ["Article 279A", "Article 265", "Article 300A", "Article 246"],
    correctAnswer: "Article 279A",
    marks: 5,
    explanation: "Article 279A inserted by the 101st Constitutional Amendment Act, 2016 establishes the GST Council.",
  },
  {
    id: "B07",
    moduleId: 3,
    level: "Beginner",
    type: "NUMERICAL",
    prompt: "Calculate the Final Invoice Value (in ₹) for an inter-state supply of ₹10,000 attracting 12% IGST (illustrative).",
    correctAnswer: "11200",
    numericTolerance: 0.5,
    marks: 5,
    explanation: "IGST = 12% of ₹10,000 = ₹1,200. Final Invoice Value = ₹10,000 + ₹1,200 = ₹11,200.",
  },
  {
    id: "B08",
    moduleId: 14,
    level: "Beginner",
    type: "MCQ",
    prompt: "Which central board administers CGST and IGST under the Ministry of Finance?",
    options: ["CBIC", "CBDT", "SEBI", "MCA"],
    correctAnswer: "CBIC",
    marks: 5,
    explanation: "Central Board of Indirect Taxes and Customs (CBIC) administers Central GST, IGST, and Customs.",
  },

  // INTERMEDIATE
  {
    id: "I01",
    moduleId: 6,
    level: "Intermediate",
    type: "NUMERICAL",
    prompt: "Basic price of machinery = ₹80,000. Packing charges = ₹4,000. Freight arranged by supplier = ₹6,000. Trade discount shown on invoice = ₹5,000. Compute Taxable Value u/s 15 (in ₹).",
    correctAnswer: "85000",
    numericTolerance: 0.5,
    marks: 10,
    explanation: "Taxable Value = 80,000 + 4,000 + 6,000 − 5,000 = ₹85,000 under Section 15(2)(c) & 15(3)(a).",
  },
  {
    id: "I02",
    moduleId: 7,
    level: "Intermediate",
    type: "CASE_STUDY",
    prompt: "Case Study: M/s Alpha Traders purchased: (1) Office Computer (GST ₹18,000), (2) Outdoor catering for staff party (GST ₹6,000), (3) Raw material reflected in GSTR-2B (GST ₹22,000). What is the Net Eligible ITC (in ₹)?",
    correctAnswer: "40000",
    numericTolerance: 0.5,
    marks: 10,
    explanation: "Outdoor catering (₹6,000) is blocked u/s 17(5)(b). Computer (₹18,000) + Raw Material (₹22,000) = ₹40,000 Eligible ITC.",
  },
  {
    id: "I03",
    moduleId: 13,
    level: "Intermediate",
    type: "NUMERICAL",
    prompt: "A normal cargo consignment valued at ₹85,000 (incl. GST) is transported by road for 520 km. What is the E-Way Bill validity in days under Rule 138?",
    correctAnswer: "3",
    numericTolerance: 0,
    marks: 10,
    explanation: "1 day per 200 km or part thereof: 520 km / 200 = 2.6 → rounded up to 3 days.",
  },
  {
    id: "I04",
    moduleId: 11,
    level: "Intermediate",
    type: "MCQ",
    prompt: "When a buyer returns defective goods to a registered supplier, which document does the supplier issue under Section 34?",
    options: ["Credit Note", "Debit Note", "Receipt Voucher", "Delivery Challan only"],
    correctAnswer: "Credit Note",
    marks: 5,
    explanation: "Sales return or excess tax charged is adjusted by the supplier issuing a Credit Note u/s 34(1).",
  },
  {
    id: "I05",
    moduleId: 12,
    level: "Intermediate",
    type: "MCQ",
    prompt: "A registered recipient paying GST under Reverse Charge Mechanism (RCM) to an unregistered supplier must issue:",
    options: ["Both a self-invoice u/s 31(3)(f) and a Payment Voucher u/s 31(3)(g)", "Only a Credit Note", "A Bill of Supply", "An E-Way Bill only"],
    correctAnswer: "Both a self-invoice u/s 31(3)(f) and a Payment Voucher u/s 31(3)(g)",
    marks: 5,
    explanation: "Sec 31(3)(f) requires a self-invoice for RCM supply from unregistered person, and Sec 31(3)(g) requires a Payment Voucher at payment.",
  },
  {
    id: "I06",
    moduleId: 15,
    level: "Intermediate",
    type: "MCQ",
    prompt: "Which GST return summarizes monthly outward supplies, inward ITC, and tax payment?",
    options: ["Form GSTR-3B", "Form GSTR-1", "Form GSTR-9", "Form GSTR-7"],
    correctAnswer: "Form GSTR-3B",
    marks: 5,
    explanation: "GSTR-3B is the monthly/quarterly summary return for discharging net tax liability, whereas GSTR-1 reports outward supplies only.",
  },
  {
    id: "I07",
    moduleId: 16,
    level: "Intermediate",
    type: "CASE_STUDY",
    prompt: "Case Study: The Proper Officer identifies a mismatch between GSTR-1 and GSTR-3B and issues Form GST ASMT-10 seeking explanation. Which section governs this action?",
    options: ["Section 61 (Scrutiny of Returns)", "Section 62 (Best Judgment Assessment)", "Section 63 (Unregistered Person)", "Section 64 (Summary Assessment)"],
    correctAnswer: "Section 61 (Scrutiny of Returns)",
    marks: 5,
    explanation: "Scrutiny of returns u/s 61 & Rule 99 starts with discrepancy notice in Form GST ASMT-10.",
  },

  // ADVANCED
  {
    id: "A01",
    moduleId: 9,
    level: "Advanced",
    type: "CASE_STUDY",
    prompt: "Case Study (ITC Utilisation): Opening ITC: IGST ₹50,000, CGST ₹20,000, SGST ₹10,000. Output Tax Liability: IGST ₹30,000, CGST ₹35,000, SGST ₹30,000. Using statutory order, what is the TOTAL Cash Payable (in ₹)?",
    correctAnswer: "15000",
    numericTolerance: 0.5,
    marks: 15,
    explanation: "Total Liability = 30k+35k+30k = ₹95,000. Total ITC = 50k+20k+10k = ₹80,000. IGST ₹50k pays IGST ₹30k and ₹20k towards CGST/SGST. CGST ₹20k + SGST ₹10k leave ₹15,000 total cash payable.",
  },
  {
    id: "A02",
    moduleId: 8,
    level: "Advanced",
    type: "NUMERICAL",
    prompt: "Common ITC (C2) = ₹2,00,000. Exempt Turnover = ₹20,00,000; Total Turnover = ₹80,00,000. Non-business usage reversal (D2) = 5% of C2. Compute Net Eligible ITC (in ₹).",
    correctAnswer: "140000",
    numericTolerance: 0.5,
    marks: 15,
    explanation: "D1 = (20L/80L) × 2,00,000 = ₹50,000. D2 = 5% × 2,00,000 = ₹10,000. Total reversal = ₹60,000. Eligible ITC = ₹2,00,000 − ₹60,000 = ₹1,40,000.",
  },
  {
    id: "A03",
    moduleId: 18,
    level: "Advanced",
    type: "NUMERICAL",
    prompt: "A State Govt PSU awards a taxable supply contract of ₹3,00,000 (excluding 18% GST). What is the total GST-TDS (2%) to be deducted u/s 51 (in ₹)?",
    correctAnswer: "6000",
    numericTolerance: 0.5,
    marks: 10,
    explanation: "Since contract value excluding GST (₹3,00,000) exceeds ₹2,50,000, TDS @ 2% applies on ₹3,00,000 = ₹6,000.",
  },
  {
    id: "A04",
    moduleId: 19,
    level: "Advanced",
    type: "NUMERICAL",
    prompt: "Zero-rated Export Turnover (under LUT) = ₹40,00,000. Adjusted Total Turnover = ₹1,00,00,000. Net ITC = ₹3,50,000. Calculate Maximum Refund u/r 89(4) (in ₹).",
    correctAnswer: "140000",
    numericTolerance: 0.5,
    marks: 10,
    explanation: "Refund = (40,00,000 / 1,00,00,000) × 3,50,000 = 0.4 × 3,50,000 = ₹1,40,000.",
  },
  {
    id: "A05",
    moduleId: 20,
    level: "Advanced",
    type: "CASE_STUDY",
    prompt: "Case Study: Gross Output Tax is ₹2,00,000, ITC is ₹1,20,000, and Net Cash Tax is ₹80,000. Return is filed 73 days late (use 365 days/year). Under Proviso to Sec 50(1) @ 18% p.a., what is the interest payable (in ₹)?",
    correctAnswer: "2880",
    numericTolerance: 2,
    marks: 10,
    explanation: "Interest u/s 50(1) Proviso applies ONLY on Net Cash Liability (₹80,000): 80,000 × 18% × (73/365) = 80,000 × 0.18 × 0.2 = ₹2,880.",
  },
  {
    id: "A06",
    moduleId: 17,
    level: "Advanced",
    type: "CASE_STUDY",
    prompt: "Case Study: In the GST Council, if the Central Government votes NO on a proposal while ALL 31 States/UTs vote YES, can the proposal pass?",
    options: [
      "No — States hold only 66.67% weightage, short of the 75% requirement",
      "Yes — 31 out of 32 members is over 96%",
      "Yes — Centre has only 1 vote",
      "Only if the GST Council Chairperson casts a tie-breaker",
    ],
    correctAnswer: "No — States hold only 66.67% weightage, short of the 75% requirement",
    marks: 10,
    explanation: "All States combined carry 2/3 (66.67%) weightage. Since 75% weighted majority is required under Art. 279A(9), neither Centre nor States can pass a proposal without the other.",
  },
];

export function evaluateAssessmentAnswer(
  q: AssessmentQuestion,
  userAnswer: string
): boolean {
  const clean = (userAnswer || "").trim();
  if (!clean) return false;
  if (q.type === "NUMERICAL" || (q.numericTolerance !== undefined && !q.options)) {
    const parsedUser = Number(clean.replace(/[₹,\s]/g, ""));
    const parsedExpected = Number(q.correctAnswer);
    if (!Number.isFinite(parsedUser)) return false;
    return Math.abs(parsedUser - parsedExpected) <= (q.numericTolerance ?? 0.5);
  }
  return clean.toLowerCase() === q.correctAnswer.trim().toLowerCase();
}
