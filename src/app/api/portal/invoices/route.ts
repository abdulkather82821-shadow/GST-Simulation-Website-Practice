import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const rows = await db
    .prepare("SELECT * FROM gst_invoices WHERE user_id = ? ORDER BY id DESC")
    .all(user.id);
  return NextResponse.json({ invoices: rows });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await req.json();
    if (!b.supplier_name || !b.customer_name || !b.invoice_no || !Array.isArray(b.items) || b.items.length === 0) {
      return NextResponse.json({ error: "Supplier, customer, invoice number, and at least 1 line item are required." }, { status: 400 });
    }

    const db = await getDb();
    const res = await db
      .prepare(
        `INSERT INTO gst_invoices (
          user_id, doc_type, invoice_no, invoice_date, supplier_name, supplier_gstin,
          supplier_state, supplier_address, customer_name, customer_gstin, customer_state,
          items_json, taxable_total, cgst_total, sgst_total, igst_total, grand_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        user.id,
        String(b.doc_type || "TAX_INVOICE"),
        String(b.invoice_no),
        String(b.invoice_date || new Date().toISOString().slice(0, 10)),
        String(b.supplier_name),
        String(b.supplier_gstin || ""),
        String(b.supplier_state || "Tamil Nadu"),
        String(b.supplier_address || ""),
        String(b.customer_name),
        String(b.customer_gstin || "URD (Unregistered)"),
        String(b.customer_state || "Tamil Nadu"),
        JSON.stringify(b.items),
        Number(b.taxable_total || 0),
        Number(b.cgst_total || 0),
        Number(b.sgst_total || 0),
        Number(b.igst_total || 0),
        Number(b.grand_total || 0)
      );

    const created = await db
      .prepare("SELECT * FROM gst_invoices WHERE id = ?")
      .get(Number(res.lastInsertRowid));

    await logActivity(
      user.id,
      10,
      "Sample Invoice Generated",
      `${b.doc_type === "BILL_OF_SUPPLY" ? "Bill of Supply" : "Tax Invoice"} ${b.invoice_no} (Total ₹${b.grand_total})`
    );

    return NextResponse.json({ invoice: created }, { status: 201 });
  } catch (err) {
    console.error("Invoice save error:", err);
    return NextResponse.json({ error: "Failed to save invoice." }, { status: 500 });
  }
}
