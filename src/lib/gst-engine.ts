export interface StateInfo {
  code: string;
  name: string;
  type: "State" | "UT_Legislature" | "UT";
}

export const INDIAN_STATES: StateInfo[] = [
  { code: "01", name: "Jammu and Kashmir", type: "UT_Legislature" },
  { code: "02", name: "Himachal Pradesh", type: "State" },
  { code: "03", name: "Punjab", type: "State" },
  { code: "04", name: "Chandigarh", type: "UT" },
  { code: "05", name: "Uttarakhand", type: "State" },
  { code: "06", name: "Haryana", type: "State" },
  { code: "07", name: "Delhi", type: "UT_Legislature" },
  { code: "08", name: "Rajasthan", type: "State" },
  { code: "09", name: "Uttar Pradesh", type: "State" },
  { code: "10", name: "Bihar", type: "State" },
  { code: "11", name: "Sikkim", type: "State" },
  { code: "12", name: "Arunachal Pradesh", type: "State" },
  { code: "13", name: "Nagaland", type: "State" },
  { code: "14", name: "Manipur", type: "State" },
  { code: "15", name: "Mizoram", type: "State" },
  { code: "16", name: "Tripura", type: "State" },
  { code: "17", name: "Meghalaya", type: "State" },
  { code: "18", name: "Assam", type: "State" },
  { code: "19", name: "West Bengal", type: "State" },
  { code: "20", name: "Jharkhand", type: "State" },
  { code: "21", name: "Odisha", type: "State" },
  { code: "22", name: "Chhattisgarh", type: "State" },
  { code: "23", name: "Madhya Pradesh", type: "State" },
  { code: "24", name: "Gujarat", type: "State" },
  { code: "26", name: "Dadra and Nagar Haveli and Daman and Diu", type: "UT" },
  { code: "27", name: "Maharashtra", type: "State" },
  { code: "29", name: "Karnataka", type: "State" },
  { code: "30", name: "Goa", type: "State" },
  { code: "31", name: "Lakshadweep", type: "UT" },
  { code: "32", name: "Kerala", type: "State" },
  { code: "33", name: "Tamil Nadu", type: "State" },
  { code: "34", name: "Puducherry", type: "UT_Legislature" },
  { code: "35", name: "Andaman and Nicobar Islands", type: "UT" },
  { code: "36", name: "Telangana", type: "State" },
  { code: "37", name: "Andhra Pradesh", type: "State" },
  { code: "38", name: "Ladakh", type: "UT" },
];

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatINR(amount: number): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function getGrade(percentage: number): {
  label: string;
  color: string;
  badgeClass: string;
} {
  if (percentage >= 90) {
    return {
      label: "Excellent",
      color: "#15803d",
      badgeClass: "bg-green-100 text-green-800 border-green-300",
    };
  }
  if (percentage >= 75) {
    return {
      label: "Very Good",
      color: "#0369a1",
      badgeClass: "bg-sky-100 text-sky-800 border-sky-300",
    };
  }
  if (percentage >= 60) {
    return {
      label: "Good",
      color: "#1d4ed8",
      badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
    };
  }
  if (percentage >= 40) {
    return {
      label: "Needs Improvement",
      color: "#b45309",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
    };
  }
  return {
    label: "Requires More Practice",
    color: "#b91c1c",
    badgeClass: "bg-red-100 text-red-800 border-red-300",
  };
}

export interface GstCalculationResult {
  taxableValue: number;
  rate: number;
  supplyType: "INTRA" | "INTER";
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  invoiceTotal: number;
}

export function calculateGst(
  taxableValue: number,
  rate: number,
  supplyType: "INTRA" | "INTER"
): GstCalculationResult {
  const tv = Math.max(0, round2(taxableValue));
  const r = Math.max(0, rate);
  if (supplyType === "INTRA") {
    const halfRate = r / 2;
    const cgst = round2((tv * halfRate) / 100);
    const sgst = round2((tv * halfRate) / 100);
    const totalGst = round2(cgst + sgst);
    return {
      taxableValue: tv,
      rate: r,
      supplyType,
      cgstRate: halfRate,
      sgstRate: halfRate,
      igstRate: 0,
      cgst,
      sgst,
      igst: 0,
      totalGst,
      invoiceTotal: round2(tv + totalGst),
    };
  } else {
    const igst = round2((tv * r) / 100);
    return {
      taxableValue: tv,
      rate: r,
      supplyType,
      cgstRate: 0,
      sgstRate: 0,
      igstRate: r,
      cgst: 0,
      sgst: 0,
      igst,
      totalGst: igst,
      invoiceTotal: round2(tv + igst),
    };
  }
}

export interface ValueOfSupplyInput {
  basicPrice: number;
  packingCharges: number;
  freight: number;
  incidentalExpenses: number;
  subsidyNonGovt: number;
  subsidyGovt: number;
  invoiceDiscount: number;
  postSupplyDiscountAgreed: number;
  gstRate: number;
  supplyType: "INTRA" | "INTER";
}

export interface ValueOfSupplyResult extends GstCalculationResult {
  additionsTotal: number;
  deductionsTotal: number;
  govtSubsidyExcluded: number;
}

/**
 * Section 15 CGST Act Valuation Engine
 */
export function calculateValueOfSupply(input: ValueOfSupplyInput): ValueOfSupplyResult {
  const additions =
    Math.max(0, input.packingCharges) +
    Math.max(0, input.freight) +
    Math.max(0, input.incidentalExpenses) +
    Math.max(0, input.subsidyNonGovt);
  const deductions =
    Math.max(0, input.invoiceDiscount) + Math.max(0, input.postSupplyDiscountAgreed);
  // Govt subsidy is excluded u/s 15(2)(e) if already excluded/not in basic price,
  // or if included in basic price it is deducted. Here we treat basicPrice as transaction base before additions.
  const taxableValue = Math.max(0, round2(input.basicPrice + additions - deductions));
  const gst = calculateGst(taxableValue, input.gstRate, input.supplyType);
  return {
    ...gst,
    additionsTotal: round2(additions),
    deductionsTotal: round2(deductions),
    govtSubsidyExcluded: round2(Math.max(0, input.subsidyGovt)),
  };
}

export interface ItcApportionmentInput {
  commonCredit: number; // C2
  nonBusinessPercent: number; // D2 = 5% of C2 if common, or user-entered %
  exemptTurnover: number; // E
  totalTurnover: number; // F
}

export interface ItcApportionmentResult {
  commonCredit: number;
  nonBusinessReversal: number; // D2
  exemptTurnoverReversal: number; // D1 = (E / F) * C2
  totalReversal: number;
  eligibleItc: number;
}

/**
 * Rule 42 CGST Rules (Simplified Educational Formula)
 */
export function calculateItcApportionment(
  input: ItcApportionmentInput
): ItcApportionmentResult {
  const c2 = Math.max(0, input.commonCredit);
  const nonBizRev = round2((c2 * Math.max(0, Math.min(100, input.nonBusinessPercent))) / 100);
  const totalT = Math.max(0, input.totalTurnover);
  const exemptT = Math.max(0, Math.min(totalT, input.exemptTurnover));
  const exemptRev = totalT > 0 ? round2((exemptT / totalT) * c2) : 0;
  const totalReversal = round2(Math.min(c2, nonBizRev + exemptRev));
  const eligibleItc = round2(Math.max(0, c2 - totalReversal));
  return {
    commonCredit: round2(c2),
    nonBusinessReversal: nonBizRev,
    exemptTurnoverReversal: exemptRev,
    totalReversal,
    eligibleItc,
  };
}

export interface ItcUtilisationInput {
  itcIgst: number;
  itcCgst: number;
  itcSgst: number;
  outIgst: number;
  outCgst: number;
  outSgst: number;
  igstCrossOrder?: "CGST_FIRST" | "SGST_FIRST";
}

export interface ItcUtilisationResult {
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
  closingItcIgst: number;
  closingItcCgst: number;
  closingItcSgst: number;
  totalItcUtilised: number;
}

/**
 * Statutory ITC Utilisation Engine (Sec 49(5), 49A, 49B & Rule 88A)
 * 1. IGST credit MUST be utilised first against Output IGST, then against Output CGST/SGST.
 * 2. IGST credit must be completely exhausted before CGST or SGST credit can be used.
 * 3. CGST credit -> Output CGST first, then Output IGST (NEVER Output SGST).
 * 4. SGST credit -> Output SGST first, then Output IGST (NEVER Output CGST).
 */
export function calculateItcUtilisation(
  input: ItcUtilisationInput
): ItcUtilisationResult {
  let remItcIgst = Math.max(0, round2(input.itcIgst));
  let remItcCgst = Math.max(0, round2(input.itcCgst));
  let remItcSgst = Math.max(0, round2(input.itcSgst));

  let remOutIgst = Math.max(0, round2(input.outIgst));
  let remOutCgst = Math.max(0, round2(input.outCgst));
  let remOutSgst = Math.max(0, round2(input.outSgst));

  // Step 1: IGST credit -> Output IGST
  const igstToIgst = round2(Math.min(remItcIgst, remOutIgst));
  remItcIgst = round2(remItcIgst - igstToIgst);
  remOutIgst = round2(remOutIgst - igstToIgst);

  // Step 2: Remaining IGST credit -> Output CGST & SGST in chosen order
  let igstToCgst = 0;
  let igstToSgst = 0;
  if (input.igstCrossOrder === "SGST_FIRST") {
    igstToSgst = round2(Math.min(remItcIgst, remOutSgst));
    remItcIgst = round2(remItcIgst - igstToSgst);
    remOutSgst = round2(remOutSgst - igstToSgst);

    igstToCgst = round2(Math.min(remItcIgst, remOutCgst));
    remItcIgst = round2(remItcIgst - igstToCgst);
    remOutCgst = round2(remOutCgst - igstToCgst);
  } else {
    igstToCgst = round2(Math.min(remItcIgst, remOutCgst));
    remItcIgst = round2(remItcIgst - igstToCgst);
    remOutCgst = round2(remOutCgst - igstToCgst);

    igstToSgst = round2(Math.min(remItcIgst, remOutSgst));
    remItcIgst = round2(remItcIgst - igstToSgst);
    remOutSgst = round2(remOutSgst - igstToSgst);
  }

  // Step 3: CGST credit -> Output CGST, then Output IGST
  const cgstToCgst = round2(Math.min(remItcCgst, remOutCgst));
  remItcCgst = round2(remItcCgst - cgstToCgst);
  remOutCgst = round2(remOutCgst - cgstToCgst);

  const cgstToIgst = round2(Math.min(remItcCgst, remOutIgst));
  remItcCgst = round2(remItcCgst - cgstToIgst);
  remOutIgst = round2(remOutIgst - cgstToIgst);

  // Step 4: SGST credit -> Output SGST, then Output IGST
  const sgstToSgst = round2(Math.min(remItcSgst, remOutSgst));
  remItcSgst = round2(remItcSgst - sgstToSgst);
  remOutSgst = round2(remOutSgst - sgstToSgst);

  const sgstToIgst = round2(Math.min(remItcSgst, remOutIgst));
  remItcSgst = round2(remItcSgst - sgstToIgst);
  remOutIgst = round2(remOutIgst - sgstToIgst);

  const totalCashPayable = round2(remOutIgst + remOutCgst + remOutSgst);
  const totalItcUtilised = round2(
    igstToIgst + igstToCgst + igstToSgst + cgstToCgst + cgstToIgst + sgstToSgst + sgstToIgst
  );

  return {
    igstToIgst,
    igstToCgst,
    igstToSgst,
    cgstToCgst,
    cgstToIgst,
    sgstToSgst,
    sgstToIgst,
    cashIgst: remOutIgst,
    cashCgst: remOutCgst,
    cashSgst: remOutSgst,
    totalCashPayable,
    closingItcIgst: remItcIgst,
    closingItcCgst: remItcCgst,
    closingItcSgst: remItcSgst,
    totalItcUtilised,
  };
}

export function estimateEwayBillValidityDays(
  distanceKm: number,
  isOverDimensionalCargo = false
): number {
  const d = Math.max(1, distanceKm);
  const step = isOverDimensionalCargo ? 20 : 200;
  return Math.ceil(d / step);
}

export function validateGstinFormat(gstin: string): boolean {
  const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return regex.test(gstin.trim().toUpperCase());
}

export function validatePanFormat(pan: string): boolean {
  const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return regex.test(pan.trim().toUpperCase());
}

export function numberToIndianWords(num: number): string {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  const convertTwo = (n: number): string => {
    if (n === 0) return "";
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  };

  const convertBelowThousand = (n: number): string => {
    if (n === 0) return "";
    if (n < 100) return convertTwo(n);
    return (
      ones[Math.floor(n / 100)] +
      " Hundred" +
      (n % 100 ? " " + convertTwo(n % 100) : "")
    );
  };

  const integerPart = Math.floor(Math.abs(num));
  const paise = Math.round((Math.abs(num) - integerPart) * 100);

  if (integerPart === 0 && paise === 0) return "Rupees Zero Only";

  const crore = Math.floor(integerPart / 10000000);
  const lakh = Math.floor((integerPart % 10000000) / 100000);
  const thousand = Math.floor((integerPart % 100000) / 1000);
  const remainder = integerPart % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${convertBelowThousand(crore)} Crore`);
  if (lakh) parts.push(`${convertTwo(lakh)} Lakh`);
  if (thousand) parts.push(`${convertTwo(thousand)} Thousand`);
  if (remainder) parts.push(convertBelowThousand(remainder));

  let result = "Rupees " + (parts.join(" ") || "Zero");
  if (paise > 0) {
    result += ` and Paise ${convertTwo(paise)}`;
  }
  return result + " Only";
}
