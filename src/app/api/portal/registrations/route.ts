import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validatePanFormat } from "@/lib/gst-engine";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM gst_registrations WHERE user_id = ? ORDER BY id DESC")
    .all(user.id);
  return NextResponse.json({ registrations: rows });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await req.json();
    const pan = String(b.pan || "").trim().toUpperCase();
    const legalName = String(b.legal_name || "").trim();
    const tradeName = String(b.trade_name || legalName).trim();
    const constitution = String(b.constitution || "Proprietorship").trim();
    const stateCode = String(b.state_code || "33").trim();
    const stateName = String(b.state_name || "Tamil Nadu").trim();
    const jurisdiction = String(b.jurisdiction || "Division I, Circle II").trim();
    const principalAddress = String(b.principal_address || "").trim();
    const businessActivity = String(b.business_activity || "Retail Business").trim();
    const bankAccount = String(b.bank_account || "").trim();
    const ifsc = String(b.ifsc || "").trim().toUpperCase();
    const aadhaarVerified = Boolean(b.aadhaar_verified);
    const docs = Array.isArray(b.documents) ? b.documents : ["PAN Card (Sample)", "Address Proof (Sample)"];
    const submitFinal = Boolean(b.submit_final);

    if (!legalName || !validatePanFormat(pan)) {
      return NextResponse.json(
        { error: "Valid Legal Name and 10-character PAN (e.g., ABCDE1234F) are required." },
        { status: 400 }
      );
    }

    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const trn = `SIM-TRN-${stateCode}${randomDigits}`;
    const arn = submitFinal ? `SIM-ARN-${stateCode}26${randomDigits}Z` : null;
    const sampleGstin = submitFinal ? `${stateCode}${pan}1Z5-SIM` : null;
    const status = submitFinal
      ? aadhaarVerified
        ? "Approved (Sample GSTIN Issued)"
        : "Submitted - Pending Verification"
      : "TRN Generated (Draft)";

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO gst_registrations (
          user_id, trn, arn, sample_gstin, legal_name, trade_name, pan, constitution,
          state_code, state_name, jurisdiction, principal_address, business_activity,
          bank_account, ifsc, aadhaar_verified, documents_json, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        trn,
        arn,
        sampleGstin,
        legalName,
        tradeName,
        pan,
        constitution,
        stateCode,
        stateName,
        jurisdiction,
        principalAddress || "Not specified",
        businessActivity,
        bankAccount || "000012345678",
        ifsc || "SBIN0001234",
        aadhaarVerified ? 1 : 0,
        JSON.stringify(docs),
        status
      );

    const created = await db
      .prepare("SELECT * FROM gst_registrations WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    await logActivity(
      user.id,
      1,
      submitFinal ? "Mock GST REG-01 Submitted" : "Mock TRN Generated",
      `${legalName} (${arn || trn})`
    );

    return NextResponse.json({ registration: created }, { status: 201 });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Failed to save mock registration." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const b = await req.json();
  const id = Number(b.id);
  const db = await getDb();
  const existing = await db
    .prepare("SELECT * FROM gst_registrations WHERE id = ? AND user_id = ?")
    .get<{ id: number; state_code: string; pan: string }>(id, user.id);

  if (!existing) {
    return NextResponse.json({ error: "Registration record not found." }, { status: 404 });
  }

  const arn = `SIM-ARN-${existing.state_code}26${Math.floor(100000 + Math.random() * 900000)}Z`;
  const sampleGstin = `${existing.state_code}${existing.pan}1Z5-SIM`;
  await db
    .prepare(
      "UPDATE gst_registrations SET arn = COALESCE(arn, ?), sample_gstin = COALESCE(sample_gstin, ?), aadhaar_verified = 1, status = 'Approved (Sample GSTIN Issued)' WHERE id = ?"
    )
    .run(arn, sampleGstin, id);

  const updated = await db.prepare("SELECT * FROM gst_registrations WHERE id = ?").get(id);
  await logActivity(user.id, 1, "Mock ARN Approved", `Sample GSTIN issued for registration #${id}`);
  return NextResponse.json({ registration: updated });
}
