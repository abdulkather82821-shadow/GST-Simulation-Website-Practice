export interface ModuleInfo {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  category:
    | "Registration & Classification"
    | "Valuation & ITC"
    | "Invoicing & Logistics"
    | "Returns & Assessments"
    | "Governance & Compliance";
  statutoryRef: string;
  summary: string;
  learningObjectives: string[];
  statutoryNote: string;
}

export interface ExerciseField {
  key: string;
  label: string;
  type: "number" | "select" | "text";
  placeholder?: string;
  options?: { value: string; label: string }[];
  unit?: string;
  helpText?: string;
}

export interface ModuleExercise {
  moduleId: number;
  title: string;
  businessName: string;
  state: string;
  scenario: string;
  givenDetails: { label: string; value: string }[];
  taskPrompt: string;
  maxMarks: number;
  fields: ExerciseField[];
  expectedAnswers: Record<string, number | string>;
  fieldLabels: Record<string, string>;
  mistakeHints: Record<string, string>;
  explanation: string[];
  statutoryDistinction: string;
}

export interface HsnPreset {
  code: string;
  type: "HSN" | "SAC";
  description: string;
  illustrativeRate: number;
}

export const HSN_SAC_PRESETS: HsnPreset[] = [
  { code: "8517", type: "HSN", description: "Electronic & Telecom Equipment (Illustrative)", illustrativeRate: 18 },
  { code: "8471", type: "HSN", description: "Computers & Laptops (Illustrative)", illustrativeRate: 18 },
  { code: "9403", type: "HSN", description: "Office & Wooden Furniture (Illustrative)", illustrativeRate: 18 },
  { code: "1006", type: "HSN", description: "Unbranded Rice / Essential Grain (Illustrative)", illustrativeRate: 0 },
  { code: "0402", type: "HSN", description: "Packaged Dairy Products (Illustrative)", illustrativeRate: 5 },
  { code: "6109", type: "HSN", description: "Readymade Cotton Apparels (Illustrative)", illustrativeRate: 12 },
  { code: "8703", type: "HSN", description: "Passenger Motor Vehicles (Illustrative)", illustrativeRate: 28 },
  { code: "998221", type: "SAC", description: "Accounting, Auditing & Bookkeeping Services", illustrativeRate: 18 },
  { code: "998314", type: "SAC", description: "IT Design & Software Development Services", illustrativeRate: 18 },
  { code: "996511", type: "SAC", description: "Road Freight / Goods Transport Agency (GTA)", illustrativeRate: 5 },
  { code: "996331", type: "SAC", description: "Restaurant / Catering Services (Non-specified)", illustrativeRate: 5 },
];

export const GST_MODULES: ModuleInfo[] = [
  {
    id: 1,
    slug: "gst-registration",
    title: "Module 1: GST Registration",
    shortTitle: "GST Registration",
    category: "Registration & Classification",
    statutoryRef: "Sections 22–25, CGST Act 2017 & Rule 8 (Form GST REG-01)",
    summary:
      "Simulate Part-A TRN generation, business constitution, jurisdiction, bank details, Aadhaar authentication, document upload, and ARN tracking.",
    learningObjectives: [
      "Understand threshold limits and mandatory registration under Sections 22 and 24.",
      "Complete Part-A and Part-B of mock Form GST REG-01.",
      "Simulate Aadhaar authentication and mock ARN/TRN status tracking.",
    ],
    statutoryNote:
      "Statutory threshold limits depend on supplier state and nature of supply (goods vs services). All TRNs, ARNs, and GSTINs generated here are strictly simulated educational identifiers.",
  },
  {
    id: 2,
    slug: "supply-classification",
    title: "Module 2: Supply Classification",
    shortTitle: "Supply Classification",
    category: "Registration & Classification",
    statutoryRef: "Sections 7 & 8 CGST Act; Sections 7, 8 & 16 IGST Act",
    summary:
      "Classify transactions into Taxable, Exempt, Nil-rated, Non-GST, Zero-rated, Intra-state, and Inter-state supplies.",
    learningObjectives: [
      "Distinguish Exempt, Nil-rated, Non-GST, and Zero-rated supplies.",
      "Determine Intra-state vs Inter-state nature using location of supplier and place of supply.",
    ],
    statutoryNote:
      "Zero-rated supplies (exports/SEZ under Sec 16 IGST Act) permit ITC refund even when exported without payment of IGST under LUT, whereas Exempt/Nil-rated supplies generally do not permit ITC.",
  },
  {
    id: 3,
    slug: "gst-rate-calculation",
    title: "Module 3: GST Rate Calculation",
    shortTitle: "GST Rate Calculation",
    category: "Registration & Classification",
    statutoryRef: "Section 9 CGST Act & Section 5 IGST Act (Levy & Collection)",
    summary:
      "Interactive GST rate calculator supporting HSN/SAC lookup, illustrative slab rates (5%, 12%, 18%, 28%), and intra/inter-state tax split.",
    learningObjectives: [
      "Apply HSN (goods) and SAC (services) codes to transactions.",
      "Compute CGST, SGST, IGST, Total GST, and Final Invoice Value accurately.",
    ],
    statutoryNote:
      "Rates such as 5%, 12%, 18%, and 28% shown in exercises are illustrative educational practice rates. Always consult latest CBIC rate notifications for real-world filings.",
  },
  {
    id: 4,
    slug: "cgst-and-sgst",
    title: "Module 4: CGST and SGST",
    shortTitle: "CGST & SGST",
    category: "Registration & Classification",
    statutoryRef: "Section 9(1) CGST Act & Section 8 IGST Act",
    summary:
      "Verify intra-state transactions, place of supply within the same state, equal 50:50 split between CGST and SGST, and invoice verification.",
    learningObjectives: [
      "Verify when CGST + SGST applies instead of IGST.",
      "Compute equal Central and State GST components on intra-state supplies.",
    ],
    statutoryNote:
      "Under India's dual GST model, intra-state supply attracts CGST and SGST (or UTGST in Union Territories without legislature) in equal halves.",
  },
  {
    id: 5,
    slug: "goods-or-services",
    title: "Module 5: Goods or Services",
    shortTitle: "Goods or Services",
    category: "Registration & Classification",
    statutoryRef: "Section 2(52), Section 2(102) & Schedule II, CGST Act 2017",
    summary:
      "Identify whether practical commercial transactions constitute supply of goods or supply of services under Schedule II.",
    learningObjectives: [
      "Differentiate Goods (HSN) and Services (SAC) with Schedule II clarity.",
      "Classify furniture, electronics, accounting consultancy, software services, and transport.",
    ],
    statutoryNote:
      "Schedule II of the CGST Act resolves ambiguous activities (e.g., works contract, restaurant service, temporary transfer of IP, custom software development treated as service).",
  },
  {
    id: 6,
    slug: "value-of-supply",
    title: "Module 6: Value of Supply",
    shortTitle: "Value of Supply",
    category: "Valuation & ITC",
    statutoryRef: "Section 15 CGST Act 2017 (Transaction Value)",
    summary:
      "Compute taxable value by adjusting basic price with packing, freight, incidental expenses, subsidies, and allowable discounts.",
    learningObjectives: [
      "Add incidental expenses, packing, and supplier-arranged freight under Section 15(2).",
      "Deduct pre-supply invoice discounts and qualifying post-supply discounts under Section 15(3).",
    ],
    statutoryNote:
      "Subsidies directly linked to price from Central/State Governments are excluded u/s 15(2)(e); non-government subsidies are included in taxable value.",
  },
  {
    id: 7,
    slug: "input-tax-credit",
    title: "Module 7: Input Tax Credit (ITC)",
    shortTitle: "Input Tax Credit",
    category: "Valuation & ITC",
    statutoryRef: "Sections 16 & 17(5) CGST Act 2017",
    summary:
      "Maintain a mock purchase register, evaluate Section 16 eligibility conditions, identify Section 17(5) blocked credits, and summarize eligible ITC.",
    learningObjectives: [
      "Verify the 4 core conditions of Section 16(2) including GSTR-2B reflection & 180-day payment.",
      "Identify blocked credits under Section 17(5) (motor vehicles, food/beverages, personal use).",
    ],
    statutoryNote:
      "Under Section 16(2)(aa), ITC is restricted to invoices/debit notes furnished by the supplier in GSTR-1 and communicated in GSTR-2B.",
  },
  {
    id: 8,
    slug: "itc-apportionment",
    title: "Module 8: ITC Apportionment",
    shortTitle: "ITC Apportionment",
    category: "Valuation & ITC",
    statutoryRef: "Sections 17(1)–17(2) CGST Act & Rule 42 CGST Rules",
    summary:
      "Apportion common input tax credit across business vs non-business use and taxable vs exempt turnover, calculating mandatory ITC reversals.",
    learningObjectives: [
      "Compute D1 (exempt turnover reversal) and D2 (non-business reversal) on common inputs.",
      "Determine net eligible ITC transferable to the Electronic Credit Ledger.",
    ],
    statutoryNote:
      "Rule 42 prescribes 5% of common credit (C2) as D2 where non-business use exists; classroom exercises may specify exact non-business % or the standard 5% rule.",
  },
  {
    id: 9,
    slug: "itc-utilisation",
    title: "Module 9: ITC Utilisation",
    shortTitle: "ITC Utilisation",
    category: "Valuation & ITC",
    statutoryRef: "Sections 49(5), 49A, 49B CGST Act & Rule 88A",
    summary:
      "Simulate the Electronic Credit Ledger to set off IGST, CGST, and SGST credits against output liabilities in statutory order and compute cash payable.",
    learningObjectives: [
      "Exhaust IGST credit fully before utilizing CGST or SGST credits.",
      "Apply the prohibition against cross-utilising CGST against SGST and vice versa.",
    ],
    statutoryNote:
      "Rule 88A allows remaining IGST credit (after paying Output IGST) to be set off against Output CGST and Output SGST in any order, before CGST/SGST credits are used.",
  },
  {
    id: 10,
    slug: "tax-invoice-bill-of-supply",
    title: "Module 10: Tax Invoice / Bill of Supply",
    shortTitle: "Tax Invoice / Bill of Supply",
    category: "Invoicing & Logistics",
    statutoryRef: "Section 31 CGST Act & Rules 46–49 CGST Rules",
    summary:
      "Create multi-item GST Tax Invoices or Bills of Supply with GSTIN validation, HSN/SAC codes, tax computation, live preview, print, and PDF download.",
    learningObjectives: [
      "Distinguish when to issue a Tax Invoice vs a Bill of Supply (exempt/composition).",
      "Prepare compliant invoice line items with HSN, taxable value, and CGST/SGST/IGST.",
    ],
    statutoryNote:
      "Generated invoices carry the mandatory educational watermark and sample GSTIN disclaimers.",
  },
  {
    id: 11,
    slug: "debit-and-credit-notes",
    title: "Module 11: Debit and Credit Notes",
    shortTitle: "Debit & Credit Notes",
    category: "Invoicing & Logistics",
    statutoryRef: "Section 34 CGST Act & Rule 53",
    summary:
      "Issue GST Credit Notes (sales return, excess billing, post-supply discount) and Debit Notes (short billing, price upward revision) with tax adjustments.",
    learningObjectives: [
      "Determine when a Credit Note reduces supplier tax liability vs Debit Note increasing it.",
      "Compute net adjusted taxable value and GST after adjustment.",
    ],
    statutoryNote:
      "Credit notes affecting GST liability must be declared in returns within the statutory time limit (30th November following the end of the financial year or annual return filing, whichever is earlier).",
  },
  {
    id: 12,
    slug: "payment-receipt-vouchers",
    title: "Module 12: Payment / Receipt Vouchers",
    shortTitle: "Payment & Receipt Vouchers",
    category: "Invoicing & Logistics",
    statutoryRef: "Section 31(3)(d)–(g) & Section 9(3)/9(4) RCM",
    summary:
      "Generate Receipt Vouchers for advances received and Payment Vouchers for Reverse Charge Mechanism (RCM) supplies from unregistered suppliers.",
    learningObjectives: [
      "Understand advance receipt GST rules (applicable to services; goods exempted via Notification 66/2017-CT).",
      "Prepare RCM Payment Vouchers and self-invoices where recipient pays tax.",
    ],
    statutoryNote:
      "Under Notification 66/2017-CT, advances received for supply of goods (normal taxpayers) are generally not taxed at advance stage; advances for services attract GST on receipt.",
  },
  {
    id: 13,
    slug: "e-way-bill",
    title: "Module 13: E-Way Bill",
    shortTitle: "E-Way Bill",
    category: "Invoicing & Logistics",
    statutoryRef: "Section 68 CGST Act & Rule 138 CGST Rules",
    summary:
      "Simulate E-Way Bill generation, consignment threshold verification (> ₹50,000), distance-based validity calculation, Part-B vehicle amendment, cancellation, and PDF download.",
    learningObjectives: [
      "Verify consignment value threshold (₹50,000) and Part-A / Part-B data requirements.",
      "Simulate Part-B vehicle updates, cancellation within 24 hours, and validity calculation.",
    ],
    statutoryNote:
      "Normal cargo E-Way Bill validity is 1 day for every 200 km (or part thereof). Every E-Way Bill number issued here is prefixed SAMPLE-EWB.",
  },
  {
    id: 14,
    slug: "gst-authorities",
    title: "Module 14: GST Authorities",
    shortTitle: "GST Authorities",
    category: "Governance & Compliance",
    statutoryRef: "Sections 3–6 & Chapter XIV CGST Act 2017",
    summary:
      "Explore the administrative hierarchy of CBIC, State GST departments, GST Council, Adjudicating & Appellate Authorities, and officer powers.",
    learningObjectives: [
      "Map central (CBIC) and state (SGST) tax administration structures.",
      "Understand cross-empowerment under Section 6 and inspection/audit powers.",
    ],
    statutoryNote:
      "Central and State officers enjoy cross-empowerment to avoid dual administrative control over the same taxpayer.",
  },
  {
    id: 15,
    slug: "gst-returns",
    title: "Module 15: GST Returns",
    shortTitle: "GST Returns",
    category: "Returns & Assessments",
    statutoryRef: "Sections 37, 39 & 44 CGST Act (GSTR-1, GSTR-3B, GSTR-9)",
    summary:
      "Prepare GSTR-1 outward supply tables, GSTR-3B summary tax & ITC set-off, and GSTR-9 annual reconciliation exercises with instant comparison.",
    learningObjectives: [
      "Populate GSTR-1 (B2B, B2C, CDNR) and reconcile outward tax with GSTR-3B Table 3.1.",
      "Compute net tax payable in GSTR-3B Table 6.1 and identify reconciliation gaps in GSTR-9.",
    ],
    statutoryNote:
      "Simulated returns do not transmit data to GSTN. Students compare entered figures directly against statutory sample solutions.",
  },
  {
    id: 16,
    slug: "gst-assessments",
    title: "Module 16: GST Assessments",
    shortTitle: "GST Assessments",
    category: "Returns & Assessments",
    statutoryRef: "Sections 59–64 CGST Act 2017",
    summary:
      "Analyse practical case studies on Self-Assessment, Provisional Assessment, Scrutiny of Returns (ASMT-10), Best Judgment Assessment, and Unregistered Person Assessment.",
    learningObjectives: [
      "Identify the appropriate assessment section (59–64) from case facts.",
      "Understand timelines and withdrawal conditions for Best Judgment orders (Sec 62).",
    ],
    statutoryNote:
      "Under Section 62(2), a valid return filed within 60 days (extendable up to 120 days with late fee) of service of a best judgment order leads to deemed withdrawal of the order.",
  },
  {
    id: 17,
    slug: "gst-council",
    title: "Module 17: GST Council",
    shortTitle: "GST Council",
    category: "Governance & Compliance",
    statutoryRef: "Article 279A of the Constitution of India (101st Amendment)",
    summary:
      "Study the constitutional mandate, membership composition, 1/3 Centre + 2/3 States voting weightage simulator, and cooperative federalism.",
    learningObjectives: [
      "Simulate GST Council voting and verify the 75% (three-fourths) weighted majority rule.",
      "Understand the Council's recommendatory role on rates, exemptions, and thresholds.",
    ],
    statutoryNote:
      "Every decision of the GST Council requires a majority of not less than three-fourths (75%) of the weighted votes of members present and voting.",
  },
  {
    id: 18,
    slug: "gst-tds-and-tcs",
    title: "Module 18: GST-TDS and GST-TCS",
    shortTitle: "GST-TDS & TCS",
    category: "Governance & Compliance",
    statutoryRef: "Sections 51 & 52 CGST Act (GSTR-7 & GSTR-8)",
    summary:
      "Compute 2% TDS on government contracts exceeding ₹2,50,000 and E-Commerce Operator TCS (with current 0.5% statutory rate note) plus reconciliation.",
    learningObjectives: [
      "Apply the ₹2,50,000 contract threshold (excluding GST) for TDS under Section 51.",
      "Calculate TCS under Section 52 on net taxable supplies through e-commerce operators.",
    ],
    statutoryNote:
      "E-Commerce TCS rate under Section 52 was reduced from 1% to 0.5% (0.25% CGST + 0.25% SGST, or 0.5% IGST) w.e.f. 10 July 2024 via Notification No. 15/2024-Central Tax.",
  },
  {
    id: 19,
    slug: "gst-refund",
    title: "Module 19: GST Refund",
    shortTitle: "GST Refund",
    category: "Returns & Assessments",
    statutoryRef: "Section 54 CGST Act & Rule 89 (Form GST RFD-01)",
    summary:
      "Determine refund eligibility for exports/zero-rated supplies, inverted duty structure, and excess cash ledger balances; simulate RFD-01 filing and tracking.",
    learningObjectives: [
      "Check the 2-year limitation period from Relevant Date under Section 54(1).",
      "Compute maximum refund for Zero-Rated Supplies without payment of tax under Rule 89(4).",
    ],
    statutoryNote:
      "All RFD-01 acknowledgements and sanction orders generated here are simulated educational records.",
  },
  {
    id: 20,
    slug: "gst-offences-and-penalties",
    title: "Module 20: GST Offences and Penalties",
    shortTitle: "Offences & Penalties",
    category: "Governance & Compliance",
    statutoryRef: "Sections 47, 50, 73/74/74A & 122–132 CGST Act",
    summary:
      "Evaluate scenarios on incorrect invoicing, ITC violations, non-filing, tax evasion, late fees, Section 50 interest (18%/24%), and statutory penalties.",
    learningObjectives: [
      "Compute Section 50 interest on net cash tax delayed and late fees under Section 47.",
      "Distinguish Section 122 penalties for bona fide errors vs wilful tax evasion.",
    ],
    statutoryNote:
      "Educational case scenarios illustrate statutory mechanics and do not constitute formal legal advice.",
  },
];

export const MODULE_EXERCISES: ModuleExercise[] = [
  {
    moduleId: 1,
    title: "Practical Exercise 1: Mandatory Registration & Turnover Threshold",
    businessName: "Kaveri Hardware & Electricals",
    state: "Tamil Nadu",
    scenario:
      "Kaveri Hardware & Electricals is a sole proprietorship exclusively supplying taxable goods in Tamil Nadu. In the current financial year, its aggregate turnover reaches ₹44,50,000 (comprising ₹42,00,000 taxable goods and ₹2,50,000 exempt goods).",
    givenDetails: [
      { label: "Taxpayer Constitution", value: "Sole Proprietorship" },
      { label: "State of Operation", value: "Tamil Nadu (Normal Category State for Goods)" },
      { label: "Taxable Goods Turnover", value: "₹42,00,000" },
      { label: "Exempt Goods Turnover", value: "₹2,50,000" },
      { label: "Nature of Supply", value: "Exclusive Supply of Goods (Intra-state)" },
    ],
    taskPrompt:
      "Calculate the Aggregate Turnover u/s 2(6), select the applicable goods threshold limit in Tamil Nadu, determine whether registration is mandatory, and identify the mock form used for fresh GST registration.",
    maxMarks: 10,
    fields: [
      { key: "aggregateTurnover", label: "Aggregate Turnover (₹)", type: "number", placeholder: "e.g. 4450000" },
      {
        key: "thresholdLimit",
        label: "Applicable Goods Threshold Limit in Tamil Nadu",
        type: "select",
        options: [
          { value: "2000000", label: "₹20,00,000" },
          { value: "4000000", label: "₹40,00,000" },
          { value: "1000000", label: "₹10,00,000" },
        ],
      },
      {
        key: "registrationRequired",
        label: "Is GST Registration Mandatory?",
        type: "select",
        options: [
          { value: "YES", label: "Yes - Mandatory" },
          { value: "NO", label: "No - Not Required" },
        ],
      },
      {
        key: "formName",
        label: "GST Registration Application Form",
        type: "select",
        options: [
          { value: "REG-01", label: "Form GST REG-01" },
          { value: "GSTR-1", label: "Form GSTR-1" },
          { value: "RFD-01", label: "Form GST RFD-01" },
        ],
      },
    ],
    expectedAnswers: {
      aggregateTurnover: 4450000,
      thresholdLimit: "4000000",
      registrationRequired: "YES",
      formName: "REG-01",
    },
    fieldLabels: {
      aggregateTurnover: "Aggregate Turnover",
      thresholdLimit: "Threshold Limit",
      registrationRequired: "Registration Mandatory",
      formName: "Application Form",
    },
    mistakeHints: {
      aggregateTurnover: "Under Section 2(6), Aggregate Turnover INCLUDES both taxable and exempt supplies (₹42,00,000 + ₹2,50,000).",
      thresholdLimit: "Tamil Nadu opted for the enhanced ₹40,00,000 threshold for exclusive suppliers of goods (Notification 10/2019-CT).",
      registrationRequired: "Since ₹44,50,000 exceeds ₹40,00,000, registration is mandatory within 30 days.",
      formName: "Fresh registration is filed in Form GST REG-01.",
    },
    explanation: [
      "1. Aggregate Turnover u/s 2(6) = Taxable Supplies (₹42,00,000) + Exempt Supplies (₹2,50,000) = ₹44,50,000.",
      "2. Threshold limit for exclusive supply of goods in Tamil Nadu is ₹40,00,000 (Notification 10/2019-Central Tax).",
      "3. Since Aggregate Turnover (₹44,50,000) > ₹40,00,000, registration is MANDATORY.",
      "4. Application for registration is submitted in Form GST REG-01 (Part A & Part B).",
    ],
    statutoryDistinction:
      "Statutory rule u/s 2(6) & Sec 22 CGST Act. Note: Certain special category states (e.g., Puducherry, Telangana) retained ₹20 lakh limit for goods.",
  },
  {
    moduleId: 2,
    title: "Practical Exercise 2: Supply Classification & Taxability",
    businessName: "Bharath Agro & Exports Pvt. Ltd.",
    state: "Maharashtra",
    scenario:
      "Classify four distinct outward transactions made by Bharath Agro & Exports (registered in Maharashtra): (A) Export of processed spices to Germany under LUT, (B) Sale of unbranded fresh vegetables in Pune, (C) Sale of motor spirit (petrol), (D) Sale of packaged masala to a retailer in Karnataka.",
    givenDetails: [
      { label: "Transaction A", value: "Export of spices to Germany under LUT" },
      { label: "Transaction B", value: "Sale of fresh vegetables (exempt by notification) in Pune" },
      { label: "Transaction C", value: "Sale of petrol (currently outside GST net)" },
      { label: "Transaction D", value: "Sale of packaged masala from Pune (MH) to Bengaluru (KA)" },
    ],
    taskPrompt: "Classify each transaction into its exact GST supply category.",
    maxMarks: 10,
    fields: [
      {
        key: "txA",
        label: "Transaction A (Export under LUT)",
        type: "select",
        options: [
          { value: "ZERO_RATED", label: "Zero-rated Supply (Sec 16 IGST)" },
          { value: "EXEMPT", label: "Exempt Supply" },
          { value: "NON_GST", label: "Non-GST Supply" },
        ],
      },
      {
        key: "txB",
        label: "Transaction B (Fresh Vegetables)",
        type: "select",
        options: [
          { value: "EXEMPT", label: "Exempt Supply (Intra-state)" },
          { value: "ZERO_RATED", label: "Zero-rated Supply" },
          { value: "NON_GST", label: "Non-GST Supply" },
        ],
      },
      {
        key: "txC",
        label: "Transaction C (Petrol)",
        type: "select",
        options: [
          { value: "NON_GST", label: "Non-GST Supply (Sec 9(2))" },
          { value: "NIL_RATED", label: "Nil-rated Supply" },
          { value: "ZERO_RATED", label: "Zero-rated Supply" },
        ],
      },
      {
        key: "txD",
        label: "Transaction D (MH to KA)",
        type: "select",
        options: [
          { value: "INTER_TAXABLE", label: "Inter-state Taxable Supply (IGST)" },
          { value: "INTRA_TAXABLE", label: "Intra-state Taxable Supply (CGST+SGST)" },
          { value: "ZERO_RATED", label: "Zero-rated Supply" },
        ],
      },
    ],
    expectedAnswers: {
      txA: "ZERO_RATED",
      txB: "EXEMPT",
      txC: "NON_GST",
      txD: "INTER_TAXABLE",
    },
    fieldLabels: {
      txA: "Transaction A",
      txB: "Transaction B",
      txC: "Transaction C",
      txD: "Transaction D",
    },
    mistakeHints: {
      txA: "Exports under Section 16(1)(a) of the IGST Act are Zero-rated supplies (eligible for ITC refund).",
      txB: "Fresh vegetables are exempted from GST via exemption notification (Exempt supply).",
      txC: "Five petroleum products including motor spirit (petrol) are Non-GST supplies under Section 9(2) until notified by GST Council.",
      txD: "Movement from Maharashtra (27) to Karnataka (29) involves two different states → Inter-state taxable supply.",
    },
    explanation: [
      "• Export to Germany = Zero-rated supply u/s 16 IGST Act.",
      "• Fresh vegetables in Pune = Exempt supply (non-taxable via exemption notification).",
      "• Petrol = Non-GST supply u/s 9(2) CGST Act.",
      "• Pune (MH) to Bengaluru (KA) = Inter-state taxable supply attracting IGST.",
    ],
    statutoryDistinction:
      "Statutory classification per Sec 2(47), Sec 9(2) CGST Act and Sec 7, Sec 16 IGST Act.",
  },
  {
    moduleId: 3,
    title: "Practical Exercise 3: Inter-State GST Rate Calculation",
    businessName: "Deccan Precision Tools Ltd.",
    state: "Karnataka",
    scenario:
      "Deccan Precision Tools Ltd. (Bengaluru, Karnataka) supplies industrial CNC components (HSN 8466) to a manufacturing factory in Chennai, Tamil Nadu. Taxable value is ₹1,20,000 and the illustrative GST rate is 18%.",
    givenDetails: [
      { label: "Supplier State", value: "Karnataka (Code 29)" },
      { label: "Recipient State", value: "Tamil Nadu (Code 33)" },
      { label: "HSN Code", value: "8466" },
      { label: "Taxable Value", value: "₹1,20,000" },
      { label: "Illustrative GST Rate", value: "18%" },
    ],
    taskPrompt: "Compute CGST, SGST, IGST, Total GST, and Final Invoice Value.",
    maxMarks: 10,
    fields: [
      { key: "cgst", label: "CGST Amount (₹)", type: "number", placeholder: "0" },
      { key: "sgst", label: "SGST Amount (₹)", type: "number", placeholder: "0" },
      { key: "igst", label: "IGST Amount (₹)", type: "number", placeholder: "e.g. 21600" },
      { key: "invoiceTotal", label: "Final Invoice Value (₹)", type: "number", placeholder: "e.g. 141600" },
    ],
    expectedAnswers: {
      cgst: 0,
      sgst: 0,
      igst: 21600,
      invoiceTotal: 141600,
    },
    fieldLabels: {
      cgst: "CGST",
      sgst: "SGST",
      igst: "IGST",
      invoiceTotal: "Final Invoice Value",
    },
    mistakeHints: {
      cgst: "Because Karnataka → Tamil Nadu is an Inter-state supply, CGST is ₹0.",
      sgst: "Because Karnataka → Tamil Nadu is an Inter-state supply, SGST is ₹0.",
      igst: "IGST = 18% of ₹1,20,000 = ₹21,600.",
      invoiceTotal: "Invoice Value = ₹1,20,000 + ₹21,600 = ₹1,41,600.",
    },
    explanation: [
      "1. Supply from Karnataka to Tamil Nadu is Inter-state (Sec 7 IGST Act).",
      "2. Therefore, IGST applies at 18%: ₹1,20,000 × 18% = ₹21,600. CGST = ₹0, SGST = ₹0.",
      "3. Final Invoice Value = ₹1,20,000 + ₹21,600 = ₹1,41,600.",
    ],
    statutoryDistinction:
      "18% is an illustrative educational GST rate; tax split follows Sec 5 IGST Act.",
  },
  {
    moduleId: 4,
    title: "Practical Exercise 4: CGST & SGST (Sri Murugan Traders)",
    businessName: "Sri Murugan Traders",
    state: "Tamil Nadu",
    scenario:
      "Sri Murugan Traders, a registered dealer in Salem, Tamil Nadu, sells electronic goods to a retail customer in Madurai, Tamil Nadu. The taxable value of the goods is ₹50,000 and the illustrative GST rate is 18%.",
    givenDetails: [
      { label: "Business", value: "Sri Murugan Traders" },
      { label: "State (Supplier & Place of Supply)", value: "Tamil Nadu (Intra-state)" },
      { label: "Transaction", value: "Sale of electronic goods" },
      { label: "Taxable Value", value: "₹50,000" },
      { label: "GST Rate (Illustrative)", value: "18%" },
    ],
    taskPrompt: "Calculate CGST, SGST, Total GST, and the Final Invoice Value.",
    maxMarks: 10,
    fields: [
      { key: "cgst", label: "CGST (9%) (₹)", type: "number", placeholder: "Enter CGST" },
      { key: "sgst", label: "SGST (9%) (₹)", type: "number", placeholder: "Enter SGST" },
      { key: "totalGst", label: "Total GST (₹)", type: "number", placeholder: "Enter Total GST" },
      { key: "invoiceTotal", label: "Final Invoice Value (₹)", type: "number", placeholder: "Enter Invoice Value" },
    ],
    expectedAnswers: {
      cgst: 4500,
      sgst: 4500,
      totalGst: 9000,
      invoiceTotal: 59000,
    },
    fieldLabels: {
      cgst: "CGST",
      sgst: "SGST",
      totalGst: "Total GST",
      invoiceTotal: "Final Invoice Value",
    },
    mistakeHints: {
      cgst: "CGST is half of 18% = 9% on ₹50,000 = ₹4,500.",
      sgst: "SGST is half of 18% = 9% on ₹50,000 = ₹4,500.",
      totalGst: "Total GST = CGST (₹4,500) + SGST (₹4,500) = ₹9,000.",
      invoiceTotal: "Invoice Value = Taxable Value (₹50,000) + Total GST (₹9,000) = ₹59,000.",
    },
    explanation: [
      "1. Both supplier (Salem) and place of supply (Madurai) are in Tamil Nadu → Intra-state supply.",
      "2. CGST (9%) = ₹50,000 × 9% = ₹4,500.",
      "3. SGST (9%) = ₹50,000 × 9% = ₹4,500.",
      "4. Total GST = ₹4,500 + ₹4,500 = ₹9,000.",
      "5. Final Invoice Value = ₹50,000 + ₹9,000 = ₹59,000.",
    ],
    statutoryDistinction:
      "Intra-state dual levy under Sec 9 CGST Act & Tamil Nadu SGST Act; 18% is used as an illustrative classroom rate.",
  },
  {
    moduleId: 5,
    title: "Practical Exercise 5: Goods vs Services (Schedule II)",
    businessName: "Apex Commercial Enterprises",
    state: "Gujarat",
    scenario:
      "Identify whether each of the following 5 commercial activities represents a Supply of Goods or a Supply of Services under the CGST Act & Schedule II.",
    givenDetails: [
      { label: "Activity 1", value: "Sale of wooden office furniture" },
      { label: "Activity 2", value: "Sale of smartphones & laptops" },
      { label: "Activity 3", value: "Monthly accounting & GST consultancy" },
      { label: "Activity 4", value: "Custom ERP software development & cloud support" },
      { label: "Activity 5", value: "Goods transportation by road (GTA)" },
    ],
    taskPrompt: "Classify each activity as GOODS or SERVICES.",
    maxMarks: 10,
    fields: [
      {
        key: "act1",
        label: "1. Sale of Furniture",
        type: "select",
        options: [
          { value: "GOODS", label: "Goods (HSN)" },
          { value: "SERVICES", label: "Services (SAC)" },
        ],
      },
      {
        key: "act2",
        label: "2. Sale of Electronic Products",
        type: "select",
        options: [
          { value: "GOODS", label: "Goods (HSN)" },
          { value: "SERVICES", label: "Services (SAC)" },
        ],
      },
      {
        key: "act3",
        label: "3. Accounting Consultancy",
        type: "select",
        options: [
          { value: "GOODS", label: "Goods (HSN)" },
          { value: "SERVICES", label: "Services (SAC)" },
        ],
      },
      {
        key: "act4",
        label: "4. Custom Software Services",
        type: "select",
        options: [
          { value: "GOODS", label: "Goods (HSN)" },
          { value: "SERVICES", label: "Services (SAC)" },
        ],
      },
      {
        key: "act5",
        label: "5. Transportation Services",
        type: "select",
        options: [
          { value: "GOODS", label: "Goods (HSN)" },
          { value: "SERVICES", label: "Services (SAC)" },
        ],
      },
    ],
    expectedAnswers: {
      act1: "GOODS",
      act2: "GOODS",
      act3: "SERVICES",
      act4: "SERVICES",
      act5: "SERVICES",
    },
    fieldLabels: {
      act1: "Sale of Furniture",
      act2: "Sale of Electronics",
      act3: "Accounting Consultancy",
      act4: "Software Services",
      act5: "Transportation Services",
    },
    mistakeHints: {
      act1: "Movable property like furniture transferred outright is Supply of Goods.",
      act2: "Smartphones and laptops are movable tangible goods.",
      act3: "Professional consultancy does not transfer movable goods → Supply of Services (SAC 9982).",
      act4: "Development, design, and upgrading of IT software is deemed Supply of Services under Schedule II Para 5(d).",
      act5: "Passenger or freight transportation is a Supply of Services (SAC 9965/9964).",
    },
    explanation: [
      "• Sale of furniture & electronics = Goods (tangible movable property u/s 2(52)).",
      "• Accounting consultancy & transportation = Services (u/s 2(102)).",
      "• Custom software development/upgradation = Specifically declared as Supply of Services under Schedule II Para 5(d).",
    ],
    statutoryDistinction:
      "Based on Sec 2(52), Sec 2(102), and Schedule II of CGST Act 2017.",
  },
  {
    moduleId: 6,
    title: "Practical Exercise 6: Value of Supply (Section 15)",
    businessName: "Narmada Industrial Suppliers",
    state: "Madhya Pradesh",
    scenario:
      "Narmada Industrial Suppliers (Indore, MP) supplies machinery within Madhya Pradesh. Basic machine price is ₹2,00,000. Packing charges (charged separately) = ₹8,000. Freight arranged by supplier = ₹12,000. Inspection/incidental charges = ₹5,000. Trade discount shown upfront on tax invoice = ₹15,000. GST rate (illustrative) = 18%.",
    givenDetails: [
      { label: "Basic Price", value: "₹2,00,000" },
      { label: "Packing Charges u/s 15(2)(c)", value: "₹8,000" },
      { label: "Freight (Incidental delivery) u/s 15(2)(c)", value: "₹12,000" },
      { label: "Incidental Inspection Charges", value: "₹5,000" },
      { label: "Discount Deducted on Invoice u/s 15(3)(a)", value: "₹15,000" },
      { label: "Supply Type & Rate", value: "Intra-state @ 18%" },
    ],
    taskPrompt: "Determine Taxable Value of Supply, Total GST (CGST + SGST), and Invoice Total.",
    maxMarks: 10,
    fields: [
      { key: "taxableValue", label: "Taxable Value u/s 15 (₹)", type: "number" },
      { key: "totalGst", label: "Total GST @ 18% (₹)", type: "number" },
      { key: "invoiceTotal", label: "Final Invoice Total (₹)", type: "number" },
    ],
    expectedAnswers: {
      taxableValue: 210000,
      totalGst: 37800,
      invoiceTotal: 247800,
    },
    fieldLabels: {
      taxableValue: "Taxable Value",
      totalGst: "Total GST",
      invoiceTotal: "Invoice Total",
    },
    mistakeHints: {
      taxableValue: "Taxable Value = 2,00,000 + 8,000 + 12,000 + 5,000 − 15,000 = ₹2,10,000.",
      totalGst: "18% of ₹2,10,000 = ₹37,800 (CGST ₹18,900 + SGST ₹18,900).",
      invoiceTotal: "₹2,10,000 + ₹37,800 = ₹2,47,800.",
    },
    explanation: [
      "1. Basic Price: ₹2,00,000",
      "2. Add Packing (₹8,000) + Freight (₹12,000) + Incidental (₹5,000) u/s 15(2)(c) = +₹25,000.",
      "3. Less Invoice Discount u/s 15(3)(a) = −₹15,000.",
      "4. Taxable Value = ₹2,10,000. Total GST (18%) = ₹37,800. Invoice Total = ₹2,47,800.",
    ],
    statutoryDistinction:
      "Valuation strictly follows Section 15(1), 15(2)(c), and 15(3)(a) of the CGST Act.",
  },
  {
    moduleId: 7,
    title: "Practical Exercise 7: Eligible vs Blocked ITC (Sec 16 & 17(5))",
    businessName: "Vindhya Tech Solutions Pvt. Ltd.",
    state: "Telangana",
    scenario:
      "During October, Vindhya Tech Solutions incurred 4 inward supplies (all reflected in GSTR-2B with valid tax invoices and paid within time): (1) Office Laptops GST = ₹36,000; (2) Accounting Audit Fees GST = ₹9,000; (3) Employee Lunch Catering (not statutorily obligatory) GST = ₹4,500; (4) Passenger Car (5-seater for MD's official & personal travel) GST = ₹1,40,000.",
    givenDetails: [
      { label: "1. Office Laptops (Business Capital Goods)", value: "GST ₹36,000" },
      { label: "2. Accounting Audit Services", value: "GST ₹9,000" },
      { label: "3. Food & Outdoor Catering (non-obligatory)", value: "GST ₹4,500" },
      { label: "4. 5-Seater Passenger Motor Car", value: "GST ₹1,40,000" },
    ],
    taskPrompt: "Compute Total GST Paid, Blocked ITC u/s 17(5), and Net Eligible ITC.",
    maxMarks: 10,
    fields: [
      { key: "totalGstPaid", label: "Total GST Paid on Purchases (₹)", type: "number" },
      { key: "blockedItc", label: "Blocked ITC u/s 17(5) (₹)", type: "number" },
      { key: "eligibleItc", label: "Net Eligible ITC Claimable (₹)", type: "number" },
    ],
    expectedAnswers: {
      totalGstPaid: 189500,
      blockedItc: 144500,
      eligibleItc: 45000,
    },
    fieldLabels: {
      totalGstPaid: "Total GST Paid",
      blockedItc: "Blocked ITC",
      eligibleItc: "Eligible ITC",
    },
    mistakeHints: {
      totalGstPaid: "Sum all 4 GST amounts: 36,000 + 9,000 + 4,500 + 1,40,000 = ₹1,89,500.",
      blockedItc: "Food catering (₹4,500) u/s 17(5)(b) and 5-seater car (₹1,40,000) u/s 17(5)(a) are blocked = ₹1,44,500.",
      eligibleItc: "Only Laptops (₹36,000) + Audit Fees (₹9,000) = ₹45,000 are eligible.",
    },
    explanation: [
      "1. Office laptops (₹36,000) & Audit services (₹9,000) are used in furtherance of business → Eligible = ₹45,000.",
      "2. Food & beverages/catering (₹4,500) is blocked u/s 17(5)(b)(i) unless statutorily obligatory.",
      "3. Motor vehicle with seating capacity <= 13 persons (₹1,40,000) is blocked u/s 17(5)(a) (unless used for further supply, passenger transport, or driving training).",
      "4. Blocked ITC = ₹1,44,500; Eligible ITC = ₹45,000.",
    ],
    statutoryDistinction:
      "Based on Section 16(1)–(2) and Section 17(5)(a)–(b) of the CGST Act.",
  },
  {
    moduleId: 8,
    title: "Practical Exercise 8: ITC Apportionment (Rule 42)",
    businessName: "Lotus Diversified Traders",
    state: "Kerala",
    scenario:
      "Lotus Diversified Traders supplies both taxable goods and exempt goods, and also uses common input services partly for non-business (personal) purposes. Common Input Tax Credit (C2) for the month is ₹1,00,000. Exempt turnover is ₹15,00,000 out of Total turnover of ₹50,00,000. Statutory 5% non-business reversal (D2) applies.",
    givenDetails: [
      { label: "Common Input Tax Credit (C2)", value: "₹1,00,000" },
      { label: "Exempt Turnover (E)", value: "₹15,00,000" },
      { label: "Total Turnover (F)", value: "₹50,00,000" },
      { label: "Non-business Usage Reversal (D2)", value: "5% of C2 (Rule 42)" },
    ],
    taskPrompt: "Compute D1 (Exempt Reversal), D2 (Non-business Reversal), Total Reversal, and Net Eligible ITC.",
    maxMarks: 10,
    fields: [
      { key: "d1", label: "D1: Exempt Turnover Reversal (₹)", type: "number" },
      { key: "d2", label: "D2: Non-business Reversal @ 5% (₹)", type: "number" },
      { key: "totalReversal", label: "Total ITC Reversal (D1 + D2) (₹)", type: "number" },
      { key: "eligibleItc", label: "Net Eligible ITC (₹)", type: "number" },
    ],
    expectedAnswers: {
      d1: 30000,
      d2: 5000,
      totalReversal: 35000,
      eligibleItc: 65000,
    },
    fieldLabels: {
      d1: "Exempt Reversal (D1)",
      d2: "Non-business Reversal (D2)",
      totalReversal: "Total Reversal",
      eligibleItc: "Net Eligible ITC",
    },
    mistakeHints: {
      d1: "D1 = (Exempt Turnover / Total Turnover) × C2 = (15,00,000 / 50,00,000) × 1,00,000 = ₹30,000.",
      d2: "D2 = 5% of C2 = 5% × 1,00,000 = ₹5,000.",
      totalReversal: "Total Reversal = D1 (₹30,000) + D2 (₹5,000) = ₹35,000.",
      eligibleItc: "Net Eligible ITC = ₹1,00,000 − ₹35,000 = ₹65,000.",
    },
    explanation: [
      "1. D1 (attributable to exempt supplies) = (E / F) × C2 = (15L / 50L) × ₹1,00,000 = ₹30,000.",
      "2. D2 (attributable to non-business use under Rule 42(1)(j)) = 5% of C2 = ₹5,000.",
      "3. Total Reversal = ₹30,000 + ₹5,000 = ₹35,000.",
      "4. Net Eligible Common ITC = ₹1,00,000 − ₹35,000 = ₹65,000.",
    ],
    statutoryDistinction:
      "Applies Rule 42(1)(i)–(j) of CGST Rules 2017 in simplified monthly form.",
  },
  {
    moduleId: 9,
    title: "Practical Exercise 9: Electronic Credit Ledger Utilisation",
    businessName: "Shakti Engineering Works",
    state: "Rajasthan",
    scenario:
      "Shakti Engineering Works has Opening Electronic Credit Ledger balances: IGST = ₹40,000, CGST = ₹15,000, SGST = ₹15,000. Output Tax Liabilities for the month are: Output IGST = ₹25,000, Output CGST = ₹30,000, Output SGST = ₹20,000. Use statutory order (set off remaining IGST against CGST first).",
    givenDetails: [
      { label: "Available ITC", value: "IGST ₹40,000 | CGST ₹15,000 | SGST ₹15,000" },
      { label: "Output Tax Liability", value: "IGST ₹25,000 | CGST ₹30,000 | SGST ₹20,000" },
      { label: "IGST Cross-utilisation Order", value: "Output CGST first, then Output SGST" },
    ],
    taskPrompt: "Calculate Remaining Cash Liability for IGST, CGST, SGST, and Total Cash Payable.",
    maxMarks: 10,
    fields: [
      { key: "igstToCgst", label: "IGST Credit used for Output CGST (₹)", type: "number" },
      { key: "cashCgst", label: "Net Cash Payable - CGST (₹)", type: "number" },
      { key: "cashSgst", label: "Net Cash Payable - SGST (₹)", type: "number" },
      { key: "totalCash", label: "Total Cash Liability Payable (₹)", type: "number" },
    ],
    expectedAnswers: {
      igstToCgst: 15000,
      cashCgst: 0,
      cashSgst: 5000,
      totalCash: 5000,
    },
    fieldLabels: {
      igstToCgst: "IGST Credit → Output CGST",
      cashCgst: "Cash CGST Payable",
      cashSgst: "Cash SGST Payable",
      totalCash: "Total Cash Payable",
    },
    mistakeHints: {
      igstToCgst: "₹40,000 IGST credit − ₹25,000 Output IGST leaves ₹15,000 IGST credit, which goes to Output CGST.",
      cashCgst: "Output CGST ₹30,000 is paid by ₹15,000 IGST credit + ₹15,000 CGST credit → ₹0 cash.",
      cashSgst: "Output SGST ₹20,000 − ₹15,000 SGST credit = ₹5,000 payable in cash.",
      totalCash: "Total Cash Liability = ₹0 (IGST) + ₹0 (CGST) + ₹5,000 (SGST) = ₹5,000.",
    },
    explanation: [
      "1. IGST Credit (₹40,000) pays Output IGST (₹25,000). Remaining IGST credit = ₹15,000.",
      "2. Remaining IGST credit (₹15,000) pays part of Output CGST (₹30,000), leaving ₹15,000 Output CGST.",
      "3. CGST Credit (₹15,000) pays the remaining ₹15,000 Output CGST → Cash CGST = ₹0.",
      "4. SGST Credit (₹15,000) pays ₹15,000 of Output SGST (₹20,000) → Cash SGST = ₹5,000.",
    ],
    statutoryDistinction:
      "Follows Sec 49(5), 49A, 49B and Rule 88A. Note: Even if remaining IGST had been used for SGST, total cash payable would remain ₹5,000 (paid towards CGST instead).",
  },
  {
    moduleId: 10,
    title: "Practical Exercise 10: Tax Invoice vs Bill of Supply",
    businessName: "GreenLeaf Book & Stationery House",
    state: "West Bengal",
    scenario:
      "A registered taxpayer under Regular Scheme sells 200 Notebooks (exempt item) worth ₹10,000 AND 100 Geometry Boxes (taxable @ 12% illustrative) worth ₹15,000 in two separate transactions to an unregistered customer in West Bengal.",
    givenDetails: [
      { label: "Supply 1", value: "200 Notebooks (Exempt) — ₹10,000" },
      { label: "Supply 2", value: "100 Geometry Boxes (Taxable @ 12% Intra-state) — ₹15,000" },
      { label: "Scheme", value: "Regular Taxpayer" },
    ],
    taskPrompt: "Identify the correct document for each supply and calculate the Tax Invoice total for Supply 2.",
    maxMarks: 10,
    fields: [
      {
        key: "doc1",
        label: "Document for Supply 1 (Exempt Goods)",
        type: "select",
        options: [
          { value: "BILL_OF_SUPPLY", label: "Bill of Supply" },
          { value: "TAX_INVOICE", label: "Tax Invoice" },
        ],
      },
      {
        key: "doc2",
        label: "Document for Supply 2 (Taxable Goods)",
        type: "select",
        options: [
          { value: "TAX_INVOICE", label: "Tax Invoice" },
          { value: "BILL_OF_SUPPLY", label: "Bill of Supply" },
        ],
      },
      { key: "cgst2", label: "CGST on Supply 2 (6%) (₹)", type: "number" },
      { key: "invoiceTotal2", label: "Tax Invoice Grand Total for Supply 2 (₹)", type: "number" },
    ],
    expectedAnswers: {
      doc1: "BILL_OF_SUPPLY",
      doc2: "TAX_INVOICE",
      cgst2: 900,
      invoiceTotal2: 16800,
    },
    fieldLabels: {
      doc1: "Document for Exempt Supply",
      doc2: "Document for Taxable Supply",
      cgst2: "CGST on Supply 2",
      invoiceTotal2: "Grand Total (Supply 2)",
    },
    mistakeHints: {
      doc1: "Under Sec 31(3)(c), a registered person supplying exempted goods issues a Bill of Supply (cannot charge GST).",
      doc2: "Taxable supply of goods requires a Tax Invoice u/s 31(1).",
      cgst2: "6% of ₹15,000 = ₹900 (and SGST 6% = ₹900).",
      invoiceTotal2: "₹15,000 + ₹900 CGST + ₹900 SGST = ₹16,800.",
    },
    explanation: [
      "1. Exempt supplies require a Bill of Supply u/s 31(3)(c).",
      "2. Taxable supplies require a Tax Invoice u/s 31(1).",
      "3. Supply 2 Tax Invoice: Taxable Value ₹15,000 + CGST (6%) ₹900 + SGST (6%) ₹900 = ₹16,800.",
    ],
    statutoryDistinction:
      "Note: If both taxable and exempt goods are supplied together to an unregistered person, Rule 46A allows an Invoice-cum-Bill of Supply.",
  },
  {
    moduleId: 11,
    title: "Practical Exercise 11: Credit Note for Sales Return (Sec 34)",
    businessName: "Surya Textiles Pvt. Ltd.",
    state: "Tamil Nadu",
    scenario:
      "Surya Textiles issued Tax Invoice #INV-204 for ₹1,00,000 + 5% IGST (₹5,000) = ₹1,05,000 to a buyer in Andhra Pradesh. Later, goods with taxable value ₹20,000 were returned by the buyer due to quality defects.",
    givenDetails: [
      { label: "Original Invoice Value", value: "₹1,00,000 + 5% IGST (₹5,000) = ₹1,05,000" },
      { label: "Returned Goods Taxable Value", value: "₹20,000" },
      { label: "Applicable Tax", value: "IGST @ 5%" },
    ],
    taskPrompt: "Identify the note to be issued, the GST adjustment amount, and the revised net taxable value.",
    maxMarks: 10,
    fields: [
      {
        key: "noteType",
        label: "Document to Issue",
        type: "select",
        options: [
          { value: "CREDIT_NOTE", label: "Credit Note (Sec 34(1))" },
          { value: "DEBIT_NOTE", label: "Debit Note (Sec 34(3))" },
        ],
      },
      { key: "igstAdjustment", label: "IGST Reduction Amount (₹)", type: "number" },
      { key: "creditNoteTotal", label: "Total Credit Note Value (₹)", type: "number" },
      { key: "revisedTaxable", label: "Revised Net Taxable Value (₹)", type: "number" },
    ],
    expectedAnswers: {
      noteType: "CREDIT_NOTE",
      igstAdjustment: 1000,
      creditNoteTotal: 21000,
      revisedTaxable: 80000,
    },
    fieldLabels: {
      noteType: "Note Type",
      igstAdjustment: "IGST Reduction",
      creditNoteTotal: "Total Credit Note Value",
      revisedTaxable: "Revised Taxable Value",
    },
    mistakeHints: {
      noteType: "Sales return reduces taxable value and tax → Supplier issues a Credit Note u/s 34(1).",
      igstAdjustment: "5% IGST on ₹20,000 returned goods = ₹1,000.",
      creditNoteTotal: "₹20,000 + ₹1,000 = ₹21,000.",
      revisedTaxable: "₹1,00,000 − ₹20,000 = ₹80,000.",
    },
    explanation: [
      "1. On sales return, the supplier issues a Credit Note u/s 34(1) CGST Act.",
      "2. Taxable value reduced = ₹20,000; IGST reduced (5%) = ₹1,000; Credit Note Total = ₹21,000.",
      "3. Revised Net Taxable Value = ₹1,00,000 − ₹20,000 = ₹80,000.",
    ],
    statutoryDistinction:
      "Supplier's reduction of output tax is subject to recipient reversing corresponding ITC.",
  },
  {
    moduleId: 12,
    title: "Practical Exercise 12: RCM Payment Voucher & Advance Receipt",
    businessName: "Mehta Logistics & Manufacturing",
    state: "Maharashtra",
    scenario:
      "Mehta Logistics (registered in Maharashtra) avails Goods Transport Agency (GTA) services from an unregistered local transporter for ₹40,000 under Reverse Charge Mechanism (RCM) @ 5% (intra-state). Determine the voucher required and RCM tax payable.",
    givenDetails: [
      { label: "Service", value: "GTA Freight Service (Intra-state)" },
      { label: "Taxable Value", value: "₹40,000" },
      { label: "RCM GST Rate (Illustrative)", value: "5% (2.5% CGST + 2.5% SGST)" },
      { label: "Supplier Status", value: "Unregistered GTA (Recipient liable u/s 9(3))" },
    ],
    taskPrompt: "Select the mandatory voucher u/s 31(3)(g) and compute RCM CGST, SGST, and Total RCM Tax.",
    maxMarks: 10,
    fields: [
      {
        key: "voucherType",
        label: "Voucher Issued at Payment u/s 31(3)(g)",
        type: "select",
        options: [
          { value: "PAYMENT_VOUCHER", label: "Payment Voucher" },
          { value: "RECEIPT_VOUCHER", label: "Receipt Voucher" },
        ],
      },
      { key: "rcmCgst", label: "RCM CGST Payable (₹)", type: "number" },
      { key: "rcmSgst", label: "RCM SGST Payable (₹)", type: "number" },
      { key: "totalRcmTax", label: "Total RCM Tax Payable in Cash (₹)", type: "number" },
    ],
    expectedAnswers: {
      voucherType: "PAYMENT_VOUCHER",
      rcmCgst: 1000,
      rcmSgst: 1000,
      totalRcmTax: 2000,
    },
    fieldLabels: {
      voucherType: "Voucher Type",
      rcmCgst: "RCM CGST",
      rcmSgst: "RCM SGST",
      totalRcmTax: "Total RCM Tax",
    },
    mistakeHints: {
      voucherType: "Section 31(3)(g) requires a Payment Voucher when paying a supplier for RCM-liable supplies.",
      rcmCgst: "2.5% of ₹40,000 = ₹1,000.",
      rcmSgst: "2.5% of ₹40,000 = ₹1,000.",
      totalRcmTax: "Total RCM Tax = ₹1,000 + ₹1,000 = ₹2,000 (must be paid via Electronic Cash Ledger, not ITC).",
    },
    explanation: [
      "1. Recipient liable u/s 9(3) must issue a Payment Voucher u/s 31(3)(g) (and a self-invoice u/s 31(3)(f) since supplier is unregistered).",
      "2. RCM CGST = 2.5% × ₹40,000 = ₹1,000; RCM SGST = ₹1,000; Total RCM Tax = ₹2,000.",
      "3. RCM liability cannot be paid using ITC; it must be discharged in cash (and subsequently claimed as ITC if eligible).",
    ],
    statutoryDistinction:
      "Based on Section 9(3) and Section 31(3)(f)–(g) of CGST Act 2017.",
  },
  {
    moduleId: 13,
    title: "Practical Exercise 13: E-Way Bill Threshold & Validity",
    businessName: "Bharat Steel Distributors",
    state: "Jharkhand",
    scenario:
      "Bharat Steel Distributors dispatches steel rods (normal non-ODC cargo) with Taxable Value ₹60,000 + 18% IGST (₹10,800) = Consignment Value ₹70,800 by road over a distance of 450 km from Ranchi to Kolkata.",
    givenDetails: [
      { label: "Taxable Value", value: "₹60,000" },
      { label: "IGST @ 18%", value: "₹10,800" },
      { label: "Total Consignment Value", value: "₹70,800" },
      { label: "Distance", value: "450 km (Normal Cargo by Road)" },
    ],
    taskPrompt: "Determine if E-Way Bill is mandatory, what value determines the ₹50,000 limit, and calculate validity days under Rule 138.",
    maxMarks: 10,
    fields: [
      {
        key: "ewbRequired",
        label: "Is E-Way Bill Mandatory?",
        type: "select",
        options: [
          { value: "YES", label: "Yes (Consignment > ₹50,000)" },
          { value: "NO", label: "No" },
        ],
      },
      { key: "consignmentValue", label: "Consignment Value for Rule 138 Check (₹)", type: "number" },
      { key: "validityDays", label: "E-Way Bill Validity (Days)", type: "number" },
    ],
    expectedAnswers: {
      ewbRequired: "YES",
      consignmentValue: 70800,
      validityDays: 3,
    },
    fieldLabels: {
      ewbRequired: "E-Way Bill Mandatory",
      consignmentValue: "Consignment Value",
      validityDays: "Validity Days",
    },
    mistakeHints: {
      ewbRequired: "Consignment value ₹70,800 exceeds ₹50,000 → E-Way Bill is mandatory.",
      consignmentValue: "Rule 138 Explanation 2 defines Consignment Value as Invoice Value INCLUDING GST (₹60,000 + ₹10,800 = ₹70,800).",
      validityDays: "1 day per 200 km or part thereof: 450 / 200 = 2.25 → rounded up to 3 days.",
    },
    explanation: [
      "1. Consignment Value includes GST = ₹60,000 + ₹10,800 = ₹70,800 (> ₹50,000 threshold).",
      "2. Hence, E-Way Bill generation is mandatory before commencement of movement.",
      "3. Validity under Rule 138(10): 1 day for every 200 km or part thereof → ceil(450 / 200) = 3 days.",
    ],
    statutoryDistinction:
      "Rule 138(1) & 138(10) of CGST Rules 2017 (200 km per day standard since Jan 2021).",
  },
  {
    moduleId: 14,
    title: "Practical Exercise 14: GST Administrative Authorities",
    businessName: "Academic Governance Case Study",
    state: "All India",
    scenario:
      "Identify the correct GST Authority responsible for each administrative/statutory function in India's indirect tax architecture.",
    givenDetails: [
      { label: "Function 1", value: "Recommends GST rates, exemptions, and threshold limits" },
      { label: "Function 2", value: "Central apex body administering CGST and IGST" },
      { label: "Function 3", value: "Section allowing Central & State officers to act on each other's taxpayers" },
    ],
    taskPrompt: "Select the matching authority or statutory concept for each item.",
    maxMarks: 10,
    fields: [
      {
        key: "auth1",
        label: "1. Body recommending rates & exemptions",
        type: "select",
        options: [
          { value: "GST_COUNCIL", label: "GST Council (Art. 279A)" },
          { value: "CBIC", label: "CBIC" },
          { value: "CESTAT", label: "GST Appellate Tribunal" },
        ],
      },
      {
        key: "auth2",
        label: "2. Central Board administering CGST/IGST",
        type: "select",
        options: [
          { value: "CBIC", label: "CBIC (Central Board of Indirect Taxes & Customs)" },
          { value: "CBDT", label: "CBDT" },
          { value: "RBI", label: "RBI" },
        ],
      },
      {
        key: "auth3",
        label: "3. Principle enabling single-interface tax administration",
        type: "select",
        options: [
          { value: "CROSS_EMPOWERMENT", label: "Cross-Empowerment (Sec 6 CGST Act)" },
          { value: "SELF_ASSESSMENT", label: "Self-Assessment (Sec 59)" },
          { value: "COMPOSITION", label: "Composition Levy (Sec 10)" },
        ],
      },
    ],
    expectedAnswers: {
      auth1: "GST_COUNCIL",
      auth2: "CBIC",
      auth3: "CROSS_EMPOWERMENT",
    },
    fieldLabels: {
      auth1: "Rate Recommending Body",
      auth2: "Central Tax Board",
      auth3: "Single-Interface Principle",
    },
    mistakeHints: {
      auth1: "The GST Council under Article 279A recommends rates, exemptions, and model laws.",
      auth2: "CBIC (under Department of Revenue, Ministry of Finance) administers Central GST & Customs.",
      auth3: "Section 6 of CGST/SGST Acts provides for Cross-Empowerment of proper officers.",
    },
    explanation: [
      "• GST Council (Article 279A) is the joint federal forum recommending GST policy.",
      "• CBIC administers CGST, IGST, and Customs at the Central level.",
      "• Cross-empowerment u/s 6 ensures a taxpayer assigned to either Centre or State faces a single authority.",
    ],
    statutoryDistinction:
      "Derived from Article 279A of the Constitution and Sections 3–6 of CGST Act 2017.",
  },
  {
    moduleId: 15,
    title: "Practical Exercise 15: GSTR-1 & GSTR-3B Return Preparation",
    businessName: "Kisan Agro Equipments",
    state: "Punjab",
    scenario:
      "For November, Kisan Agro Equipments has: Outward B2B Intra-state supplies = ₹4,00,000 @ 18% GST; Outward B2C Intra-state supplies = ₹1,00,000 @ 18% GST. Eligible ITC in GSTR-2B = CGST ₹30,000 and SGST ₹30,000. Prepare GSTR-1 total outward taxable value and GSTR-3B net cash payable.",
    givenDetails: [
      { label: "GSTR-1 Table 4 (B2B Intra-state)", value: "₹4,00,000 @ 18%" },
      { label: "GSTR-1 Table 7 (B2C Others Intra-state)", value: "₹1,00,000 @ 18%" },
      { label: "GSTR-3B Table 4 (Eligible ITC)", value: "CGST ₹30,000 | SGST ₹30,000" },
    ],
    taskPrompt: "Calculate Total Outward Taxable Value, Total Output CGST, Output SGST, and Net Cash Payable in GSTR-3B.",
    maxMarks: 10,
    fields: [
      { key: "totalTaxable", label: "Total Outward Taxable Value (₹)", type: "number" },
      { key: "outputCgst", label: "GSTR-3B Output CGST (9%) (₹)", type: "number" },
      { key: "outputSgst", label: "GSTR-3B Output SGST (9%) (₹)", type: "number" },
      { key: "netCashTotal", label: "Total Net Tax Payable in Cash (₹)", type: "number" },
    ],
    expectedAnswers: {
      totalTaxable: 500000,
      outputCgst: 45000,
      outputSgst: 45000,
      netCashTotal: 30000,
    },
    fieldLabels: {
      totalTaxable: "Outward Taxable Value",
      outputCgst: "Output CGST",
      outputSgst: "Output SGST",
      netCashTotal: "Net Cash Tax Payable",
    },
    mistakeHints: {
      totalTaxable: "B2B (₹4,00,000) + B2C (₹1,00,000) = ₹5,00,000.",
      outputCgst: "9% of ₹5,00,000 = ₹45,000.",
      outputSgst: "9% of ₹5,00,000 = ₹45,000.",
      netCashTotal: "Cash CGST (45,000 − 30,000 = 15,000) + Cash SGST (45,000 − 30,000 = 15,000) = ₹30,000.",
    },
    explanation: [
      "1. GSTR-1 Total Outward Taxable Supplies = ₹4,00,000 + ₹1,00,000 = ₹5,00,000.",
      "2. GSTR-3B Table 3.1 Output Tax: CGST = ₹45,000, SGST = ₹45,000.",
      "3. Less Eligible ITC (Table 4): CGST ₹30,000, SGST ₹30,000.",
      "4. Net Cash Payable (Table 6.1) = ₹15,000 CGST + ₹15,000 SGST = ₹30,000.",
    ],
    statutoryDistinction:
      "Classroom monthly return reconciliation between GSTR-1 (Sec 37) and GSTR-3B (Sec 39).",
  },
  {
    moduleId: 16,
    title: "Practical Exercise 16: GST Assessments Case Analysis",
    businessName: "National Textiles Case Scenarios",
    state: "Uttar Pradesh",
    scenario:
      "Match three assessment situations under Chapter XII of the CGST Act to their respective statutory sections.",
    givenDetails: [
      { label: "Case 1", value: "Taxpayer self-computes tax and files monthly GSTR-3B" },
      { label: "Case 2", value: "Proper officer issues ASMT-10 noticing mismatch between GSTR-1 and GSTR-3B" },
      { label: "Case 3", value: "Registered dealer fails to file returns despite notice u/s 46; officer estimates tax" },
    ],
    taskPrompt: "Select the applicable GST Assessment type for each case.",
    maxMarks: 10,
    fields: [
      {
        key: "case1",
        label: "Case 1: Monthly self-computed return",
        type: "select",
        options: [
          { value: "SEC_59", label: "Self-Assessment (Sec 59)" },
          { value: "SEC_60", label: "Provisional Assessment (Sec 60)" },
          { value: "SEC_62", label: "Best Judgment (Sec 62)" },
        ],
      },
      {
        key: "case2",
        label: "Case 2: Discrepancy notice ASMT-10",
        type: "select",
        options: [
          { value: "SEC_61", label: "Scrutiny of Returns (Sec 61)" },
          { value: "SEC_63", label: "Unregistered Assessment (Sec 63)" },
          { value: "SEC_64", label: "Summary Assessment (Sec 64)" },
        ],
      },
      {
        key: "case3",
        label: "Case 3: Non-filer estimated tax",
        type: "select",
        options: [
          { value: "SEC_62", label: "Best Judgment Assessment of Non-Filers (Sec 62)" },
          { value: "SEC_60", label: "Provisional Assessment (Sec 60)" },
          { value: "SEC_59", label: "Self-Assessment (Sec 59)" },
        ],
      },
    ],
    expectedAnswers: {
      case1: "SEC_59",
      case2: "SEC_61",
      case3: "SEC_62",
    },
    fieldLabels: {
      case1: "Case 1",
      case2: "Case 2",
      case3: "Case 3",
    },
    mistakeHints: {
      case1: "Section 59 mandates Self-Assessment by every registered person.",
      case2: "Section 61 & Rule 99 govern Scrutiny of Returns via Form GST ASMT-10.",
      case3: "Section 62 empowers Best Judgment Assessment against registered non-filers.",
    },
    explanation: [
      "• Case 1 = Self-Assessment (Sec 59).",
      "• Case 2 = Scrutiny of Returns via ASMT-10 (Sec 61).",
      "• Case 3 = Best Judgment Assessment of Non-Filers (Sec 62).",
    ],
    statutoryDistinction:
      "Chapter XII (Sections 59–64) of the CGST Act 2017.",
  },
  {
    moduleId: 17,
    title: "Practical Exercise 17: GST Council Voting Weightage",
    businessName: "GST Council Constitutional Simulation",
    state: "New Delhi",
    scenario:
      "In a GST Council meeting with full attendance, a rate recommendation receives support from the Central Government (100% of Centre's vote) and 20 out of 31 State/UT members present and voting. Calculate the weighted vote percentage and determine if the resolution passes.",
    givenDetails: [
      { label: "Central Government Weightage", value: "1/3 (33.33%)" },
      { label: "All States/UTs Combined Weightage", value: "2/3 (66.67%)" },
      { label: "States Voting 'YES'", value: "20 out of 31 States/UTs" },
      { label: "Centre Voting", value: "YES" },
    ],
    taskPrompt: "Compute Centre's weighted % (2 decimals), States' weighted % (2 decimals), Total YES %, and whether the resolution passes (requires >= 75%).",
    maxMarks: 10,
    fields: [
      { key: "centreWeight", label: "Centre Weighted Share (%)", type: "number", placeholder: "e.g. 33.33" },
      { key: "statesWeight", label: "20/31 States Weighted Share (%)", type: "number", placeholder: "e.g. 43.01" },
      { key: "totalWeight", label: "Total Weighted Vote in Favour (%)", type: "number", placeholder: "e.g. 76.34" },
      {
        key: "passed",
        label: "Does the Resolution Pass (>= 75%)?",
        type: "select",
        options: [
          { value: "YES", label: "Yes - Passed" },
          { value: "NO", label: "No - Rejected" },
        ],
      },
    ],
    expectedAnswers: {
      centreWeight: 33.33,
      statesWeight: 43.01,
      totalWeight: 76.34,
      passed: "YES",
    },
    fieldLabels: {
      centreWeight: "Centre Share %",
      statesWeight: "States Share %",
      totalWeight: "Total YES %",
      passed: "Resolution Outcome",
    },
    mistakeHints: {
      centreWeight: "Centre always carries 1/3 weightage = 33.33%.",
      statesWeight: "(20 / 31) × 66.67% = 43.01%.",
      totalWeight: "33.33% + 43.01% = 76.34%.",
      passed: "Since 76.34% >= 75% (3/4th majority), the resolution PASSES.",
    },
    explanation: [
      "1. Centre weight = 1/3 = 33.33%.",
      "2. States weight = (20 / 31) × (2/3 × 100) = 43.01%.",
      "3. Total weighted votes in favour = 33.33% + 43.01% = 76.34%.",
      "4. Article 279A(9) requires >= 75% (three-fourths majority) → Resolution PASSES.",
    ],
    statutoryDistinction:
      "Article 279A(9) of the Constitution of India. Notice neither Centre alone (33.33%) nor States alone (66.67%) can reach 75% unilaterally—enforcing cooperative federalism.",
  },
  {
    moduleId: 18,
    title: "Practical Exercise 18: GST-TDS (Sec 51) & E-Commerce TCS (Sec 52)",
    businessName: "Tamil Nadu PWD & E-Shop Marketplace",
    state: "Tamil Nadu",
    scenario:
      "Part A: State PWD awards an intra-state supply contract with Taxable Value ₹4,00,000 (+ 18% GST = ₹4,72,000) to a registered contractor. Part B: An E-Commerce Operator (ECO) facilitates intra-state taxable supplies of net value ₹2,00,000 for a seller (use current 0.5% statutory TCS rate effective 10.07.2024).",
    givenDetails: [
      { label: "Contract Value (excl. GST)", value: "₹4,00,000 (Threshold > ₹2,50,000)" },
      { label: "TDS Rate u/s 51", value: "2% (1% CGST + 1% SGST) on value excl. GST" },
      { label: "Net E-Commerce Supply u/s 52", value: "₹2,00,000 (Intra-state)" },
      { label: "TCS Rate u/s 52 (Notif. 15/2024-CT)", value: "0.5% (0.25% CGST + 0.25% SGST)" },
    ],
    taskPrompt: "Compute TDS CGST, TDS SGST, Total TDS, and Total TCS.",
    maxMarks: 10,
    fields: [
      { key: "tdsCgst", label: "TDS - CGST (1% of ₹4,00,000) (₹)", type: "number" },
      { key: "tdsSgst", label: "TDS - SGST (1% of ₹4,00,000) (₹)", type: "number" },
      { key: "totalTds", label: "Total TDS Deducted u/s 51 (₹)", type: "number" },
      { key: "totalTcs", label: "Total TCS Collected u/s 52 @ 0.5% (₹)", type: "number" },
    ],
    expectedAnswers: {
      tdsCgst: 4000,
      tdsSgst: 4000,
      totalTds: 8000,
      totalTcs: 1000,
    },
    fieldLabels: {
      tdsCgst: "TDS CGST",
      tdsSgst: "TDS SGST",
      totalTds: "Total TDS",
      totalTcs: "Total TCS",
    },
    mistakeHints: {
      tdsCgst: "TDS applies on value EXCLUDING GST: 1% × ₹4,00,000 = ₹4,000.",
      tdsSgst: "1% × ₹4,00,000 = ₹4,000.",
      totalTds: "Total TDS = ₹4,000 + ₹4,000 = ₹8,000 (reported in GSTR-7).",
      totalTcs: "0.5% of ₹2,00,000 = ₹1,000 (0.25% CGST ₹500 + 0.25% SGST ₹500, reported in GSTR-8).",
    },
    explanation: [
      "1. Contract value ₹4,00,000 (excl. GST) exceeds ₹2,50,000 threshold u/s 51 → 2% TDS applies on ₹4,00,000.",
      "2. TDS CGST = ₹4,000; TDS SGST = ₹4,000; Total TDS = ₹8,000.",
      "3. TCS @ 0.5% on net taxable supplies ₹2,00,000 = ₹1,000 (₹500 CGST + ₹500 SGST).",
    ],
    statutoryDistinction:
      "Sec 51 TDS threshold & value exclude GST. Sec 52 TCS rate reflects Notif. 15/2024-CT (0.5% total w.e.f. 10.07.2024).",
  },
  {
    moduleId: 19,
    title: "Practical Exercise 19: GST Refund Calculation (Zero-Rated Exports)",
    businessName: "Madras Leather Exports",
    state: "Tamil Nadu",
    scenario:
      "Madras Leather Exports exports goods under LUT (without payment of IGST) with Zero-rated Export Turnover = ₹30,00,000. Domestic Taxable Turnover = ₹20,00,000 (Total Adjusted Turnover = ₹50,00,000). Net ITC availed during the period = ₹2,50,000.",
    givenDetails: [
      { label: "Zero-Rated Export Turnover (LUT)", value: "₹30,00,000" },
      { label: "Adjusted Total Turnover", value: "₹50,00,000" },
      { label: "Net ITC", value: "₹2,50,000" },
      { label: "Formula (Rule 89(4))", value: "(Zero-rated Turnover × Net ITC) / Adjusted Total Turnover" },
    ],
    taskPrompt: "Calculate Maximum Refund Amount under Rule 89(4), select the refund form, and state the statutory filing time limit.",
    maxMarks: 10,
    fields: [
      { key: "maxRefund", label: "Maximum Eligible Refund u/r 89(4) (₹)", type: "number" },
      {
        key: "refundForm",
        label: "GST Refund Application Form",
        type: "select",
        options: [
          { value: "RFD-01", label: "Form GST RFD-01" },
          { value: "REG-01", label: "Form GST REG-01" },
          { value: "PMT-06", label: "Form GST PMT-06" },
        ],
      },
      {
        key: "timeLimitYears",
        label: "Time Limit from Relevant Date (Sec 54)",
        type: "select",
        options: [
          { value: "2", label: "2 Years" },
          { value: "1", label: "1 Year" },
          { value: "3", label: "3 Years" },
        ],
      },
    ],
    expectedAnswers: {
      maxRefund: 150000,
      refundForm: "RFD-01",
      timeLimitYears: "2",
    },
    fieldLabels: {
      maxRefund: "Maximum Refund",
      refundForm: "Refund Form",
      timeLimitYears: "Time Limit",
    },
    mistakeHints: {
      maxRefund: "Refund = (30,00,000 × 2,50,000) / 50,00,000 = ₹1,50,000.",
      refundForm: "Refund applications are filed electronically in Form GST RFD-01.",
      timeLimitYears: "Section 54(1) prescribes 2 years from the Relevant Date.",
    },
    explanation: [
      "1. Rule 89(4) Refund = (₹30,00,000 / ₹50,00,000) × ₹2,50,000 = 0.60 × ₹2,50,000 = ₹1,50,000.",
      "2. Application Form = Form GST RFD-01.",
      "3. Statutory time limit u/s 54(1) = 2 years from the Relevant Date.",
    ],
    statutoryDistinction:
      "Based on Section 54(1) & (3) CGST Act and Rule 89(4) CGST Rules (simplified export turnover assumption).",
  },
  {
    moduleId: 20,
    title: "Practical Exercise 20: Interest (Sec 50) & Penalty (Sec 122)",
    businessName: "Starline Agencies",
    state: "Bihar",
    scenario:
      "Starline Agencies filed its GSTR-3B return 30 days late. Gross Output Tax was ₹1,00,000, Eligible ITC used was ₹60,000, and Net Cash Tax paid late was ₹40,000. Separately, it also issued an invoice without actual supply of goods involving tax of ₹50,000. Compute Section 50(1) interest (take 365 days/year @ 18% p.a. rounded to nearest rupee) and identify Section 122(1) penalty for fake invoicing.",
    givenDetails: [
      { label: "Gross Tax / ITC / Net Cash Tax", value: "₹1,00,000 / ₹60,000 / ₹40,000" },
      { label: "Delay in Payment", value: "30 days (use 365-day year)" },
      { label: "Interest Rate u/s 50(1)", value: "18% p.a. on Net Cash Liability" },
      { label: "Fake Invoice Tax Evaded", value: "₹50,000 (Sec 122(1)(ii))" },
    ],
    taskPrompt: "Compute Net Cash Tax subject to interest, Section 50 Interest (nearest ₹), and Minimum Statutory Penalty u/s 122(1) (considering CGST+SGST combined minimum ₹20,000 vs tax evaded).",
    maxMarks: 10,
    fields: [
      { key: "interestBase", label: "Tax Base for Sec 50(1) Interest (₹)", type: "number" },
      { key: "interestAmount", label: "Interest @ 18% for 30 days (nearest ₹)", type: "number" },
      { key: "sec122Penalty", label: "Section 122(1) Penalty for ₹50,000 Fake Invoice (₹)", type: "number" },
    ],
    expectedAnswers: {
      interestBase: 40000,
      interestAmount: 592,
      sec122Penalty: 50000,
    },
    fieldLabels: {
      interestBase: "Interest Base",
      interestAmount: "Sec 50 Interest",
      sec122Penalty: "Sec 122 Penalty",
    },
    mistakeHints: {
      interestBase: "Proviso to Sec 50(1) charges interest ONLY on the Net Cash Liability (₹40,000), not gross tax.",
      interestAmount: "₹40,000 × 18% × (30 / 365) = ₹591.78 → rounded to ₹592.",
      sec122Penalty: "Under Sec 122(1), penalty is ₹10,000 (CGST+SGST ₹20,000) OR 100% of tax evaded (₹50,000), whichever is HIGHER → ₹50,000.",
    },
    explanation: [
      "1. Under Proviso to Sec 50(1), interest on delayed return filing applies solely on Net Cash Liability = ₹40,000.",
      "2. Interest = ₹40,000 × 18% × (30 / 365) = ₹591.78 ≈ ₹592.",
      "3. Under Sec 122(1)(ii), issuing invoice without supply attracts penalty of higher of ₹10,000 (each under CGST & SGST = ₹20,000 total) or 100% of tax amount (₹50,000) = ₹50,000.",
    ],
    statutoryDistinction:
      "Educational illustration of Sec 50(1) Proviso and Sec 122(1) CGST Act; not formal legal advice.",
  },
];
