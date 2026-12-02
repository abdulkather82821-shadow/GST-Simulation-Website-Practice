export interface TheoryChapter {
  moduleId: number;
  title: string;
  statutoryRef: string;
  coreConcept: string;
  keyProvisions: string[];
  gstPortalExample: string;
  examPoints: string[];
}

export const GST_THEORY_CHAPTERS: TheoryChapter[] = [
  {
    moduleId: 1,
    title: "1. GST Registration (Form GST REG-01)",
    statutoryRef: "Sections 22–25 CGST Act 2017 & Rule 8",
    coreConcept:
      "Registration is the gateway to the GST ecosystem. Once registered, a taxpayer receives a 15-digit PAN-based GSTIN, becomes legally authorised to collect GST, and can claim Input Tax Credit (ITC).",
    keyProvisions: [
      "Section 22 Threshold: ₹40 lakh for exclusive suppliers of goods (most states), ₹20 lakh for services or mixed supplies (₹10 lakh in specified special category states).",
      "Section 24 Compulsory Registration (irrespective of turnover): Inter-state taxable suppliers, Casual Taxable Persons, Reverse Charge (RCM) recipients, E-Commerce Operators, and TDS/TCS deductors.",
      "15-Digit GSTIN Structure: [2-digit State Code] + [10-digit PAN] + [1-digit Entity Code] + [Z] + [1 Checksum]. Example: 33AABCS1429B1Z5 (33 = Tamil Nadu).",
      "Two-Part Filing on GST Portal: Part-A validates PAN, email, and mobile OTP to issue a 15-digit TRN; Part-B captures business address, bank account, promoters, and Aadhaar authentication to generate an ARN.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Services > Registration > New Registration > Select 'Taxpayer', State 'Tamil Nadu', District 'Salem', enter PAN & Legal Name → Generate TRN → Login with TRN → Complete Part-B & Aadhaar OTP → Receive ARN.",
    examPoints: [
      "Aggregate turnover u/s 2(6) includes taxable, exempt, export, and inter-state supplies on an all-India PAN basis, excluding GST itself and inward RCM supplies.",
      "Effective date of registration is the date of liability if applied within 30 days; otherwise the date of grant of registration.",
    ],
  },
  {
    moduleId: 2,
    title: "2. Supply & Types of Supply",
    statutoryRef: "Sections 7, 8 CGST Act & Sections 7, 8, 16 IGST Act",
    coreConcept:
      "The taxable event under GST is 'Supply' made for consideration in the course or furtherance of business. Correct classification determines taxability, ITC eligibility, and CGST+SGST vs IGST levy.",
    keyProvisions: [
      "Taxable Supply: Attracts GST at notified slab rates (e.g., 5%, 12%, 18%, 28% illustrative).",
      "Exempt Supply (Sec 2(47)): Includes Nil-rated (0% tariff), Wholly Exempted by notification u/s 11, and Non-taxable supplies. ITC on inputs used exclusively for exempt supply is disallowed.",
      "Non-GST Supply (Sec 9(2)): Alcoholic liquor for human consumption & 5 petroleum products (crude, petrol, diesel, ATF, natural gas) — outside GST until notified.",
      "Zero-Rated Supply (Sec 16 IGST Act): Exports of goods/services and supplies to SEZ Developer/Unit. Exporter can export under LUT without IGST and claim refund of unutilised ITC.",
      "Intra-State vs Inter-State: Same State/UT for supplier location & place of supply = Intra-State (CGST + SGST/UTGST); Different States/UTs or imports/exports = Inter-State (IGST).",
    ],
    gstPortalExample:
      "In GSTR-1 & GSTR-3B on the portal, Zero-rated supplies are reported separately in Table 6A (Exports) & Table 3.1(b), while Nil-rated/Exempt/Non-GST supplies go into Table 8 (GSTR-1) & Table 3.1(c)/(e) (GSTR-3B).",
    examPoints: [
      "Schedule I lists 4 activities treated as Supply even WITHOUT consideration (e.g., permanent transfer of business assets on which ITC was availed; supply between distinct/related persons).",
      "Always distinguish Zero-rated (ITC allowed + refund) from Exempt/Nil-rated (no ITC).",
    ],
  },
  {
    moduleId: 3,
    title: "3. GST Rate Structure & HSN / SAC Classification",
    statutoryRef: "Section 9 CGST Act & Section 5 IGST Act",
    coreConcept:
      "Goods are classified globally under HSN (Harmonised System of Nomenclature) while Services use SAC (Services Accounting Code starting with 99). GST is charged ad valorem on the transaction value.",
    keyProvisions: [
      "Illustrative Classroom Rate Slabs: 0% (essential grains), 5% (necessities), 12%, 18% (standard goods & most services), 28% (luxury/demerit items, sometimes with Compensation Cess).",
      "HSN Digit Requirement on Invoices (Notification 78/2020-CT): Up to ₹5 crore turnover — 4 digits for B2B; above ₹5 crore turnover — 6 digits mandatory.",
      "CGST + SGST split: For any intra-state rate R%, CGST = R/2% and SGST = R/2%. For inter-state, full R% is IGST.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Services > User Services > Search HSN Code allows taxpayers to look up 4/6/8-digit HSN and 6-digit SAC codes before preparing GSTR-1 Table 12 (HSN-wise Summary of Outward Supplies).",
    examPoints: [
      "Check latest CBIC Rate Notifications for real-world filings; classroom exercises explicitly state the illustrative GST rate.",
    ],
  },
  {
    moduleId: 4,
    title: "4. Dual GST: CGST, SGST / UTGST & IGST",
    statutoryRef: "Section 9(1) CGST Act, UTGST Act & Section 5 IGST Act",
    coreConcept:
      "India follows a Dual GST model where both Centre and State concurrently tax intra-state supplies, whereas the Centre collects IGST on inter-state supplies and apportions the state share to the destination state.",
    keyProvisions: [
      "GST is a destination-based consumption tax: revenue accrues to the State where goods/services are consumed (Place of Supply).",
      "Intra-State Supply (e.g., Salem to Madurai within Tamil Nadu): CGST (50%) + SGST (50%).",
      "Union Territories without legislature (e.g., Chandigarh, Ladakh, Lakshadweep): CGST + UTGST.",
      "Example (Sri Murugan Traders, Tamil Nadu): Taxable Value ₹50,000 @ 18% → CGST (9%) = ₹4,500 + SGST (9%) = ₹4,500 → Total GST = ₹9,000 → Invoice Total = ₹59,000.",
    ],
    gstPortalExample:
      "When creating an invoice or filing GSTR-1 B2B invoices on the GST portal, selecting Recipient State = Supplier State automatically enables CGST & SGST columns and disables IGST.",
    examPoints: [
      "Never charge IGST on intra-state supplies or CGST+SGST on inter-state supplies — Section 77 CGST Act deals with refund/re-payment when tax is paid under the wrong head.",
    ],
  },
  {
    moduleId: 5,
    title: "5. Goods vs Services (Schedule II)",
    statutoryRef: "Sections 2(52), 2(102) & Schedule II CGST Act",
    coreConcept:
      "Goods mean every kind of movable property (excluding money & securities), while Services mean anything other than goods. Schedule II resolves borderline commercial activities.",
    keyProvisions: [
      "Supply of Goods: Sale of furniture (HSN 9403), electronic products (HSN 8517/8528), machinery, and transfer of title in movable goods.",
      "Supply of Services: Accounting consultancy (SAC 9982), road/air/rail transport (SAC 9965), custom software development & upgradation (Schedule II Para 5(d), SAC 998314), works contract (Para 6(a)), restaurant/catering (Para 6(b)).",
      "Schedule III (Negative List): Neither goods nor services — employee services to employer, court/tribunal fees, funeral services, sale of land & completed building.",
    ],
    gstPortalExample:
      "On the portal, GSTR-1 Table 12 requires separate HSN/SAC codes and Unit Quantity Codes (UQC) — services use UQC 'OTH-OTHERS' while goods use 'NOS', 'KGS', 'PCS', etc.",
    examPoints: [
      "Composite Supply (Sec 2(30)): Naturally bundled supplies taxed at the rate of the Principal Supply. Mixed Supply (Sec 2(74)): Single price for independent items taxed at the HIGHEST rate among them.",
    ],
  },
  {
    moduleId: 6,
    title: "6. Value of Supply (Transaction Valuation)",
    statutoryRef: "Section 15 CGST Act 2017 & CGST Rules 27–35",
    coreConcept:
      "GST is calculated on the Transaction Value — the price actually paid or payable where supplier and recipient are unrelated and price is the sole consideration.",
    keyProvisions: [
      "Inclusions u/s 15(2): Other taxes/cesses (except GST), supplier expenses paid by buyer, incidental expenses (packing, weighment, inspection, supplier-arranged freight/insurance), interest/late fee for delayed payment (on receipt), and Non-Government subsidies linked to price.",
      "Exclusions u/s 15(2)(e) & 15(3): Central/State Government subsidies; pre-supply discounts recorded on the tax invoice; post-supply discounts ONLY if agreed beforehand, linked to specific invoices, and recipient reverses proportionate ITC.",
    ],
    gstPortalExample:
      "Taxable Value computed u/s 15 becomes the base figure entered in the 'Taxable Value' field of Tax Invoices, GSTR-1, and GSTR-3B Table 3.1.",
    examPoints: [
      "Formula: Basic Price + Packing + Freight + Incidental Expenses + Non-Govt Subsidies − Allowable Invoice Discounts = Taxable Value.",
    ],
  },
  {
    moduleId: 7,
    title: "7. Input Tax Credit (ITC) Eligibility & Blocked Credit",
    statutoryRef: "Sections 16 & 17(5) CGST Act 2017",
    coreConcept:
      "ITC eliminates the cascading effect of tax by allowing registered taxpayers to offset GST paid on business inputs, input services, and capital goods against output tax liability.",
    keyProvisions: [
      "Section 16(2) Mandatory Conditions: (a) Possession of Tax Invoice/Debit Note; (aa) Invoice furnished by supplier in GSTR-1 and reflected in recipient's GSTR-2B; (b) Receipt of goods/services; (c) Tax actually paid to Govt; (d) Valid return filed; Payment to supplier within 180 days.",
      "Section 17(5) Blocked Credits (No ITC): Motor vehicles for passenger transport with seating capacity <= 13 persons (unless used for resale, passenger transport, or driving training); Food, beverages, outdoor catering, beauty/health/club memberships (unless statutorily obligatory); Works contract/construction of immovable property (except plant & machinery); Goods lost/stolen/destroyed/given as free samples; Personal consumption.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Services > Returns > Returns Dashboard > View GSTR-2B (Auto-drafted ITC Statement). Only GSTR-2B eligible credits flow into GSTR-3B Table 4(A), while Section 17(5) blocked credits are reversed/excluded in Table 4(B).",
    examPoints: [
      "Time limit u/s 16(4): ITC for a financial year can be claimed up to 30th November following the end of that FY or furnishing of Annual Return (GSTR-9), whichever is earlier.",
    ],
  },
  {
    moduleId: 8,
    title: "8. ITC Apportionment & Reversal",
    statutoryRef: "Sections 17(1)–17(2) & Rule 42 / Rule 43 CGST Rules",
    coreConcept:
      "When common inputs/input services are used partly for business & non-business purposes, or partly for taxable (including zero-rated) & exempt supplies, proportionate ITC must be reversed.",
    keyProvisions: [
      "Common Credit (C2) = Total Input Tax − Credits exclusively for non-business/exempt/blocked uses − Credits exclusively for taxable/zero-rated supplies.",
      "D1 (Exempt Turnover Reversal): D1 = (Exempt Turnover E / Total Turnover F) × C2.",
      "D2 (Non-Business Usage Reversal): Standard Rule 42(1)(j) prescribes 5% of C2 where common inputs/services are partly used for non-business purposes.",
      "Net Eligible Common ITC = C2 − (D1 + D2).",
    ],
    gstPortalExample:
      "On the GST Portal, D1 and D2 reversals are reported monthly in GSTR-3B Table 4(B)(1) ('As per rules 38, 42 and 43 of CGST Rules'), reducing Net ITC available in Table 4(C).",
    examPoints: [
      "Zero-rated supplies (exports/SEZ) are treated as TAXABLE turnover for Rule 42 — never include them in Exempt Turnover E!",
    ],
  },
  {
    moduleId: 9,
    title: "9. ITC Utilisation & Electronic Credit Ledger",
    statutoryRef: "Sections 49(5), 49A, 49B & Rule 88A CGST Rules",
    coreConcept:
      "Every taxpayer maintains 3 electronic ledgers on the GST Portal: Electronic Liability Register, Electronic Credit Ledger (ITC), and Electronic Cash Ledger (Challan PMT-06).",
    keyProvisions: [
      "Mandatory Statutory Order: (1) IGST Credit must be completely exhausted first — against Output IGST, then against Output CGST & Output SGST in any order (Rule 88A).",
      "(2) Only AFTER IGST credit becomes zero can CGST or SGST credit be used.",
      "(3) CGST Credit → Output CGST first, then Output IGST (NEVER Output SGST).",
      "(4) SGST Credit → Output SGST first, then Output IGST (NEVER Output CGST).",
      "Cash-Only Liabilities: Reverse Charge (RCM) tax, Interest, Late Fee, Penalty, and Composition tax cannot be paid via Credit Ledger.",
    ],
    gstPortalExample:
      "Inside GSTR-3B Table 6.1 ('Payment of Tax') on www.gst.gov.in, the portal enforces Rule 88A validation and blocks any attempt to offset CGST against SGST or use CGST/SGST before exhausting IGST.",
    examPoints: [
      "In exams, always show the 4-row offset table: Output Head | Liability | IGST ITC | CGST ITC | SGST ITC | Cash Payable.",
    ],
  },
  {
    moduleId: 10,
    title: "10. Tax Invoice & Bill of Supply",
    statutoryRef: "Section 31 CGST Act & Rules 46–49",
    coreConcept:
      "A Tax Invoice is the primary legal evidence of supply and basis for recipient ITC. Exempt suppliers and Composition taxpayers cannot charge GST and instead issue a Bill of Supply.",
    keyProvisions: [
      "Mandatory Tax Invoice Fields (Rule 46): Supplier name, address & GSTIN; consecutive serial number (max 16 chars); Date; Recipient name/address & GSTIN (if registered) or State name & code (if B2C >= ₹50,000); HSN/SAC; Qty & Description; Taxable value; Tax rate & CGST/SGST/IGST amounts.",
      "Time Limit for Goods: On or before removal (where movement involved) or delivery. For Services: Within 30 days of supply (45 days for banks/NBFCs).",
      "E-Invoicing (IRN): Mandatory for taxpayers crossing notified aggregate turnover thresholds (currently ₹5 crore+ for B2B/exports via IRP).",
    ],
    gstPortalExample:
      "Tax Invoice details uploaded by suppliers in GSTR-1 flow directly into the buyer's GSTR-2B via the GST Portal.",
    examPoints: [
      "When both taxable and exempt goods are supplied together to an unregistered customer, a single 'Invoice-cum-Bill of Supply' (Rule 46A) can be issued.",
    ],
  },
  {
    moduleId: 11,
    title: "11. Debit Notes & Credit Notes",
    statutoryRef: "Section 34 CGST Act & Rule 53",
    coreConcept:
      "Rather than cancelling or overwriting issued tax invoices, post-invoice upward or downward adjustments to taxable value or tax are executed via GST Debit or Credit Notes.",
    keyProvisions: [
      "Credit Note (Sec 34(1)): Issued by SUPPLIER when taxable value/tax charged exceeds actual value, goods are returned (sales return), or supplies are deficient. Reduces supplier's output tax (subject to recipient ITC reversal).",
      "Debit Note (Sec 34(3)): Issued by SUPPLIER when taxable value/tax charged was less than actual value (short billing / upward price revision). Increases supplier's output tax.",
      "Time Limit for Credit Note: Must be declared in returns no later than 30th November following the end of the FY or filing of Annual Return, whichever is earlier.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Credit/Debit Notes to registered buyers are reported in GSTR-1 Table 9B (CDNR) and unregistered buyers in Table 9B (CDNUR).",
    examPoints: [
      "Under GST, BOTH Debit Notes and Credit Notes are issued by the SUPPLIER (unlike commercial accounting where buyers also send debit notes).",
    ],
  },
  {
    moduleId: 12,
    title: "12. Receipt & Payment Vouchers (Advances & RCM)",
    statutoryRef: "Section 31(3)(d)–(g) & Section 9(3)/9(4)",
    coreConcept:
      "Special GST vouchers bridge timing and liability gaps when advances are received for services or when the recipient pays tax under Reverse Charge Mechanism (RCM).",
    keyProvisions: [
      "Receipt Voucher (Sec 31(3)(d)): Issued by supplier on receipt of advance payment. Under Notification 66/2017-CT, advances for GOODS (normal taxpayers) do not trigger GST until invoice; advances for SERVICES attract GST upon receipt.",
      "Payment Voucher (Sec 31(3)(g)) & Self-Invoice (Sec 31(3)(f)): Issued by a registered recipient at the time of making payment for RCM supplies (e.g., GTA freight, advocate legal services, sponsorship) received from an unregistered supplier.",
    ],
    gstPortalExample:
      "On the GST Portal: Advances received for services go into GSTR-1 Table 11A, while RCM inward liabilities are declared and paid in cash in GSTR-3B Table 3.1(d).",
    examPoints: [
      "RCM tax paid in cash in GSTR-3B Table 3.1(d) can be simultaneously claimed as ITC in Table 4(A)(3) in the same month if used for taxable business.",
    ],
  },
  {
    moduleId: 13,
    title: "13. E-Way Bill System (Form GST EWB-01)",
    statutoryRef: "Section 68 CGST Act & Rule 138 CGST Rules",
    coreConcept:
      "An E-Way Bill is an electronic permit required before moving goods of consignment value exceeding ₹50,000, preventing tax evasion during transit.",
    keyProvisions: [
      "₹50,000 Threshold: Calculated on total Invoice Value INCLUDING GST (exempt goods excluded).",
      "Two Parts: Part-A (GSTINs, invoice, HSN, value, place of delivery) & Part-B (Transporter ID, Mode, Vehicle Number).",
      "Validity Period (Rule 138(10)): Normal cargo = 1 day for every 200 km or part thereof; Over-Dimensional Cargo (ODC) = 1 day for every 20 km or part thereof.",
      "Amendment & Cancellation: Part-B (Vehicle No.) can be updated anytime during validity if vehicle breaks down/transships; entire EWB can be cancelled within 24 hours if goods are not transported.",
    ],
    gstPortalExample:
      "On ewaybillgst.gov.in (linked to GST Portal): Generate New → Enter Part-A & Part-B → Receive 12-digit EWB Number → Print EWB → Use 'Update Vehicle No' for Part-B changes.",
    examPoints: [
      "If distance is 450 km (normal cargo): 450 / 200 = 2.25 → rounded UP to 3 days validity.",
    ],
  },
  {
    moduleId: 14,
    title: "14. GST Administrative Authorities",
    statutoryRef: "Sections 3–6 & Chapter XIV CGST Act",
    coreConcept:
      "GST is administered jointly by the Central Board of Indirect Taxes & Customs (CBIC) for CGST/IGST and State Commercial Taxes Departments for SGST, unified through Cross-Empowerment.",
    keyProvisions: [
      "CBIC (Ministry of Finance): Supervises Central Tax zones, Principal Chief Commissioners, Commissioners, Joint/Deputy Commissioners, and Superintendents.",
      "State GST Authorities: Headed by State Commissioners of Commercial Taxes.",
      "Section 6 Cross-Empowerment: Taxpayers are allocated to either Central or State administrative jurisdiction (90:10 below ₹1.5 Cr; 50:50 above ₹1.5 Cr) so they deal with only ONE officer.",
      "Key Officer Powers: Scrutiny (Sec 61), Audit (Sec 65), Inspection/Search/Seizure (Sec 67), Summons (Sec 70), Demand & Recovery (Sec 73/74/74A).",
    ],
    gstPortalExample:
      "Taxpayers can view their assigned Central/State Jurisdiction in 'My Profile > Jurisdiction Details' on www.gst.gov.in and respond to notices under 'Services > User Services > View Additional Notices/Orders'.",
    examPoints: [
      "Once proceedings are initiated by either Central or State proper officer on a subject matter, the other authority cannot initiate parallel proceedings on the same issue.",
    ],
  },
  {
    moduleId: 15,
    title: "15. GST Returns (GSTR-1, GSTR-3B & GSTR-9)",
    statutoryRef: "Sections 37, 39 & 44 CGST Act",
    coreConcept:
      "Returns are statutory declarations of outward supplies, inward ITC, tax computation, and tax payment filed periodically on www.gst.gov.in.",
    keyProvisions: [
      "GSTR-1 (Outward Supplies): Due 11th of next month (Monthly) or 13th after quarter (QRMP). Reports B2B, B2C, Exports, Credit/Debit Notes, HSN Summary.",
      "GSTR-2B: Auto-generated static monthly ITC statement on 14th of next month based on suppliers' GSTR-1.",
      "GSTR-3B (Summary Return & Tax Payment): Due 20th of next month (Monthly) or 22nd/24th (QRMP). Discharges tax via Credit & Cash Ledgers.",
      "GSTR-9 (Annual Return): Due 31st December following end of FY (optional up to ₹2 Cr turnover as notified). Reconciles GSTR-1, GSTR-3B, and Audited Books.",
    ],
    gstPortalExample:
      "www.gst.gov.in Workflow: Services > Returns > Returns Dashboard → Select FY & Month → Search → Prepare Online GSTR-1 (File with EVC/DSC) → Prepare Online GSTR-3B → Offset Liability & Pay Cash → File Return.",
    examPoints: [
      "GSTR-1 outward tax MUST reconcile with GSTR-3B Table 3.1; any excess in GSTR-1 triggers automated Rule 88C intimation (DRC-01B).",
    ],
  },
  {
    moduleId: 16,
    title: "16. GST Assessments & Scrutiny",
    statutoryRef: "Sections 59–64 CGST Act & Rules 98–100",
    coreConcept:
      "Assessment determines tax liability. While GST relies primarily on Self-Assessment, tax officers hold statutory powers to scrutinize, provisionally assess, or pass Best Judgment orders.",
    keyProvisions: [
      "Sec 59 Self-Assessment: Taxpayer computes & pays tax in returns.",
      "Sec 60 Provisional Assessment (ASMT-01/04): When unable to determine value or rate, taxpayer applies with bond/security; finalized within 6 months.",
      "Sec 61 Scrutiny of Returns (ASMT-10): Officer flags discrepancies; taxpayer replies in ASMT-11 within 30 days.",
      "Sec 62 Best Judgment (Non-Filers): Officer estimates tax if return isn't filed after notice u/s 46. Order is deemed withdrawn if valid return is filed within 60 days (extendable to 120 days with late fee).",
      "Sec 63 Unregistered Persons & Sec 64 Summary Assessment (protecting revenue in urgent cases).",
    ],
    gstPortalExample:
      "Scrutiny notices (ASMT-10) and replies (ASMT-11) are exchanged digitally inside 'Dashboard > Services > User Services > View Notices and Orders'.",
    examPoints: [
      "Remember the exact statutory forms: ASMT-10 (Scrutiny Notice), ASMT-11 (Taxpayer Reply), ASMT-12 (Acceptance Order), ASMT-13 (Best Judgment Order).",
    ],
  },
  {
    moduleId: 17,
    title: "17. GST Council & Cooperative Federalism",
    statutoryRef: "Article 279A of the Constitution of India",
    coreConcept:
      "Created by the 101st Constitutional Amendment Act 2016, the GST Council is India's landmark federal forum uniting the Union Government and all States/UTs on a single decision-making table.",
    keyProvisions: [
      "Composition: Union Finance Minister (Chairperson), Union MoS (Revenue/Finance), and one Minister nominated by each State & UT with legislature (Delhi, Puducherry, J&K).",
      "Quorum: 50% of total members of the Council.",
      "Voting Weightage (Art. 279A(9)): Central Government = 1/3rd (33.33%) of total votes cast; All States/UTs combined = 2/3rd (66.67%) of total votes cast.",
      "Decision Rule: Requires >= 75% (three-fourths) weighted majority of members present and voting. Neither Centre nor States can pass a motion unilaterally!",
    ],
    gstPortalExample:
      "GST Council recommendations (e.g., 54th/55th Council meetings) are operationalized by CBIC via Central Tax Notifications on cbic-gst.gov.in and implemented on www.gst.gov.in.",
    examPoints: [
      "Every GST Council decision requires >= 75% weighted vote: Centre (33.33%) + at least ~20 of 31 States.",
    ],
  },
  {
    moduleId: 18,
    title: "18. GST-TDS (Sec 51) & E-Commerce TCS (Sec 52)",
    statutoryRef: "Sections 51 & 52 CGST Act (GSTR-7 & GSTR-8)",
    coreConcept:
      "TDS and TCS are audit-trail mechanisms where government buyers (TDS) and e-commerce marketplaces (TCS) withhold a small percentage of supplier consideration and deposit it with the government.",
    keyProvisions: [
      "TDS u/s 51 (Form GSTR-7, due 10th): Govt Dept/Local Authority/PSU deducts 2% TDS (1% CGST + 1% SGST or 2% IGST) ONLY when total contract value EXCLUDING GST exceeds ₹2,50,000.",
      "TCS u/s 52 (Form GSTR-8, due 10th): E-Commerce Operator (Amazon, Flipkart, etc.) collects TCS on net value of taxable supplies made through it. Rate reduced from 1% to 0.5% (0.25% CGST + 0.25% SGST, or 0.5% IGST) w.e.f. 10 July 2024 (Notif. 15/2024-CT).",
      "Supplier Benefit: Deducted TDS/TCS reflects in supplier's Electronic Cash Ledger after acceptance on the GST portal.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Services > Returns > TDS and TCS Credit Received allows suppliers to accept/reject TDS & TCS credits into their Electronic Cash Ledger.",
    examPoints: [
      "TDS applies on value EXCLUDING GST, and is NOT deducted if supplier location & place of supply differ from recipient's registration state.",
    ],
  },
  {
    moduleId: 19,
    title: "19. GST Refunds (Form GST RFD-01)",
    statutoryRef: "Section 54 CGST Act & Rule 89",
    coreConcept:
      "Timely refund of unutilised ITC or excess cash keeps exports competitive and prevents working capital blockage.",
    keyProvisions: [
      "Eligible Refund Cases: (1) Zero-rated exports / SEZ supplies (with IGST payment or unutilised ITC under LUT); (2) Inverted Duty Structure (Input tax rate > Output tax rate); (3) Excess Electronic Cash Ledger balance; (4) Tax paid under wrong head (Sec 77).",
      "Rule 89(4) Export Refund Formula: Maximum Refund = (Zero-Rated Turnover × Net ITC) / Adjusted Total Turnover.",
      "Time Limit: 2 years from the 'Relevant Date' u/s 54(1). Minimum threshold: ₹1,000.",
      "Forms: RFD-01 (Application), RFD-02 (Acknowledgement within 15 days), RFD-04 (90% Provisional Refund for exports within 7 days), RFD-06 (Final Sanction Order within 60 days).",
    ],
    gstPortalExample:
      "On www.gst.gov.in: Services > Refunds > Application for Refund → Select Refund Type → Upload Statement & Undertakings → File Form RFD-01 → Track Status via ARN.",
    examPoints: [
      "No refund of unutilised ITC is allowed if exported goods are subject to Export Duty, or if supplier claims drawback of CGST/IGST.",
    ],
  },
  {
    moduleId: 20,
    title: "20. Offences, Interest, Late Fee & Penalties",
    statutoryRef: "Sections 47, 50, 73/74/74A & 122–132 CGST Act",
    coreConcept:
      "GST compliance balances automatic interest/late fees for delays with strict monetary penalties and prosecution for deliberate tax evasion or fake invoicing.",
    keyProvisions: [
      "Interest u/s 50(1): 18% p.a. on delayed tax payment — Proviso clarifies that for delayed return filing, interest applies ONLY on Net Cash Liability (not gross tax paid via ITC). 24% p.a. u/s 50(3) for undue/excess ITC wrongly utilised.",
      "Late Fee u/s 47: Per-day fee for late GSTR-1 / GSTR-3B filing, subject to turnover-based upper caps.",
      "Penalty u/s 122(1) (21 specified offences like fake invoices, tax collected not paid, bogus ITC): Higher of ₹10,000 (each CGST & SGST = ₹20,000) OR 100% of tax evaded.",
      "Section 74A (Unified Demand Provision inserted via Finance Act 2024): Standardizes show-cause notice timelines for FY 2024-25 onwards with lower penalty for non-fraud vs 100% for fraud.",
    ],
    gstPortalExample:
      "On www.gst.gov.in: GSTR-3B automatically computes Section 47 Late Fee from the previous month's late filing and adds a Section 50 Interest declaration table (Table 5.1).",
    examPoints: [
      "Always verify whether the question asks for interest on Gross Tax or Net Cash Tax — under Proviso to Sec 50(1), delayed GSTR-3B interest is ALWAYS on Net Cash Tax!",
    ],
  },
];
