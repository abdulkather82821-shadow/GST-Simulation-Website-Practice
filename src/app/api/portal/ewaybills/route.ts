import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { estimateEwayBillValidityDays } from "@/lib/gst-engine";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM gst_ewaybills WHERE user_id = ? ORDER BY id DESC")
    .all(user.id);
  return NextResponse.json({ ewaybills: rows });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await req.json();
    const goodsValue = Number(b.goods_value || 0);
    const distanceKm = Math.max(1, Number(b.distance_km || 1));

    if (!b.supplier_name || !b.recipient_name || !b.invoice_no || !b.goods_desc || goodsValue <= 0) {
      return NextResponse.json(
        { error: "Supplier, recipient, invoice number, goods description, and positive value are required." },
        { status: 400 }
      );
    }

    const ewbNo = `SAMPLE-EWB-${Math.floor(100000000000 + Math.random() * 899999999999)}`;
    const validityDays = estimateEwayBillValidityDays(distanceKm, false);

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO gst_ewaybills (
          user_id, ewb_no, supplier_name, supplier_gstin, recipient_name, recipient_gstin,
          invoice_no, goods_desc, hsn_code, goods_value, transporter_name, vehicle_no,
          distance_km, transport_mode, validity_days, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active (Sample)')`
      )
      .run(
        user.id,
        ewbNo,
        String(b.supplier_name),
        String(b.supplier_gstin || "33AABCS1429B1Z5"),
        String(b.recipient_name),
        String(b.recipient_gstin || "29AABCR2211C1Z8"),
        String(b.invoice_no),
        String(b.goods_desc),
        String(b.hsn_code || "8517"),
        goodsValue,
        String(b.transporter_name || "Self / Road Carrier"),
        String(b.vehicle_no || "TN-30-AB-1234").toUpperCase(),
        distanceKm,
        String(b.transport_mode || "Road"),
        validityDays
      );

    const created = await db
      .prepare("SELECT * FROM gst_ewaybills WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    await logActivity(user.id, 13, "Sample E-Way Bill Generated", `${ewbNo} (${distanceKm} km, ${validityDays}d validity)`);
    return NextResponse.json({ ewaybill: created }, { status: 201 });
  } catch (err) {
    console.error("EWB error:", err);
    return NextResponse.json({ error: "Failed to generate sample E-Way Bill." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const b = await req.json();
  const id = Number(b.id);
  const action = String(b.action || "");

  const db = await getDb();
  const row = await db
    .prepare("SELECT * FROM gst_ewaybills WHERE id = ? AND user_id = ?")
    .get<{ id: number; ewb_no: string; amend_history_json: string; status: string }>(id, user.id);

  if (!row) {
    return NextResponse.json({ error: "Sample E-Way Bill not found." }, { status: 404 });
  }

  const history = JSON.parse(row.amend_history_json || "[]") as {
    at: string;
    action: string;
    note: string;
  }[];

  if (action === "CANCEL") {
    history.push({
      at: new Date().toISOString(),
      action: "Cancelled",
      note: String(b.reason || "Order cancelled / mistake in entry"),
    });
    await db
      .prepare("UPDATE gst_ewaybills SET status = 'Cancelled (Sample)', amend_history_json = ? WHERE id = ?")
      .run(JSON.stringify(history), id);
    await logActivity(user.id, 13, "Sample E-Way Bill Cancelled", `${row.ewb_no}`);
  } else if (action === "AMEND_VEHICLE") {
    const newVehicle = String(b.vehicle_no || "").trim().toUpperCase();
    const newTransporter = String(b.transporter_name || "").trim();
    if (!newVehicle) {
      return NextResponse.json({ error: "New vehicle number is required for Part-B amendment." }, { status: 400 });
    }
    history.push({
      at: new Date().toISOString(),
      action: "Part-B Amended",
      note: `Vehicle updated to ${newVehicle}${newTransporter ? ` (${newTransporter})` : ""}`,
    });
    await db
      .prepare(
        "UPDATE gst_ewaybills SET vehicle_no = ?, transporter_name = COALESCE(NULLIF(?, ''), transporter_name), amend_history_json = ? WHERE id = ?"
      )
      .run(newVehicle, newTransporter, JSON.stringify(history), id);
    await logActivity(user.id, 13, "Sample E-Way Bill Amended", `${row.ewb_no} → ${newVehicle}`);
  }

  const updated = await db.prepare("SELECT * FROM gst_ewaybills WHERE id = ?").get(id);
  return NextResponse.json({ ewaybill: updated });
}
