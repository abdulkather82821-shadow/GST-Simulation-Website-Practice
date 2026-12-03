import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM purchase_register WHERE user_id = ? ORDER BY id DESC")
    .all(user.id);
  return NextResponse.json({ purchases: rows });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await req.json();
    const gstPaid = Number(b.gst_paid || 0);
    const taxableValue = Number(b.taxable_value || 0);
    const hasInvoice = Boolean(b.has_invoice);
    const goodsReceived = Boolean(b.goods_received);
    const inGstr2b = Boolean(b.in_gstr2b);
    const paid180Days = Boolean(b.paid_180_days);
    const blockedCategory = String(b.blocked_category || "NONE");

    if (!b.vendor_name || !b.invoice_no || taxableValue <= 0 || gstPaid < 0) {
      return NextResponse.json({ error: "Vendor name, invoice no, and valid amounts are required." }, { status: 400 });
    }

    const eligibleItc =
      hasInvoice && goodsReceived && inGstr2b && paid180Days && blockedCategory === "NONE"
        ? gstPaid
        : 0;

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO purchase_register (
          user_id, vendor_name, vendor_gstin, invoice_no, invoice_date, description,
          taxable_value, gst_paid, has_invoice, goods_received, in_gstr2b, paid_180_days,
          blocked_category, eligible_itc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        String(b.vendor_name),
        String(b.vendor_gstin || "33AABCV1234K1Z1"),
        String(b.invoice_no),
        String(b.invoice_date || new Date().toISOString().slice(0, 10)),
        String(b.description || "Inward Supply"),
        taxableValue,
        gstPaid,
        hasInvoice ? 1 : 0,
        goodsReceived ? 1 : 0,
        inGstr2b ? 1 : 0,
        paid180Days ? 1 : 0,
        blockedCategory,
        eligibleItc
      );

    const created = await db
      .prepare("SELECT * FROM purchase_register WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    await logActivity(
      user.id,
      7,
      "Purchase Invoice Added",
      `${b.vendor_name} (${b.invoice_no}) — Eligible ITC: ₹${eligibleItc}`
    );

    return NextResponse.json({ purchase: created }, { status: 201 });
  } catch (err) {
    console.error("Purchase register error:", err);
    return NextResponse.json({ error: "Failed to add purchase entry." }, { status: 500 });
  }
}
