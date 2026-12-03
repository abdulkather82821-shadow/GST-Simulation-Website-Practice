import { NextRequest, NextResponse } from "next/server";
import { getRequestUser, logActivity } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { calculateItcUtilisation, round2 } from "@/lib/gst-engine";

interface LedgerRow {
  user_id: number;
  sample_gstin: string;
  trade_name: string;
  cash_igst: number;
  cash_cgst: number;
  cash_sgst: number;
  credit_igst: number;
  credit_cgst: number;
  credit_sgst: number;
}

async function ensureUserLedger(userId: number): Promise<LedgerRow> {
  const db = await getDb();
  let ledger = await db
    .prepare("SELECT * FROM gst_ledgers WHERE user_id = ?")
    .get<LedgerRow>(userId);

  if (!ledger) {
    await db
      .prepare("INSERT OR IGNORE INTO gst_ledgers (user_id) VALUES (?)")
      .run(userId);
    ledger = await db
      .prepare("SELECT * FROM gst_ledgers WHERE user_id = ?")
      .get<LedgerRow>(userId);
  }
  return {
    ...ledger!,
    cash_igst: Number(ledger!.cash_igst),
    cash_cgst: Number(ledger!.cash_cgst),
    cash_sgst: Number(ledger!.cash_sgst),
    credit_igst: Number(ledger!.credit_igst),
    credit_cgst: Number(ledger!.credit_cgst),
    credit_sgst: Number(ledger!.credit_sgst),
  };
}

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = await getDb();
  const ledger = await ensureUserLedger(user.id);
  const challans = await db
    .prepare("SELECT * FROM gst_challans WHERE user_id = ? ORDER BY id DESC LIMIT 20")
    .all(user.id);
  const returnsFiled = await db
    .prepare("SELECT * FROM gst_returns_filed WHERE user_id = ? ORDER BY id DESC LIMIT 20")
    .all(user.id);

  return NextResponse.json({
    ledger,
    challans,
    returnsFiled,
  });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await req.json();
    const action = String(b.action || "");
    const db = await getDb();
    const ledger = await ensureUserLedger(user.id);

    if (action === "PAY_CHALLAN") {
      const cgst = Math.max(0, round2(Number(b.cgst || 0)));
      const sgst = Math.max(0, round2(Number(b.sgst || 0)));
      const igst = Math.max(0, round2(Number(b.igst || 0)));
      const interest = Math.max(0, round2(Number(b.interest || 0)));
      const lateFee = Math.max(0, round2(Number(b.late_fee || 0)));
      const total = round2(cgst + sgst + igst + interest + lateFee);
      const paymentMode = String(b.payment_mode || "E-Payment (Simulated NetBanking)");

      if (total <= 0) {
        return NextResponse.json(
          { error: "Challan total must be greater than ₹0.00." },
          { status: 400 }
        );
      }

      const cpin = `SIM-CPIN-${Math.floor(1000000000 + Math.random() * 8999999999)}`;
      await db
        .prepare(
          `INSERT INTO gst_challans (user_id, cpin, cgst, sgst, igst, interest, late_fee, total_amount, payment_mode, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid (Simulated)')`
        )
        .run(user.id, cpin, cgst, sgst, igst, interest, lateFee, total, paymentMode);

      await db
        .prepare(
          `UPDATE gst_ledgers
           SET cash_igst = cash_igst + ?, cash_cgst = cash_cgst + ?, cash_sgst = cash_sgst + ?, updated_at = CURRENT_TIMESTAMP
           WHERE user_id = ?`
        )
        .run(
          igst,
          cgst + Math.round(interest / 2) + Math.round(lateFee / 2),
          sgst + Math.floor(interest / 2) + Math.floor(lateFee / 2),
          user.id
        );

      await logActivity(
        user.id,
        15,
        "PMT-06 Challan Paid (Simulated)",
        `${cpin} for ₹${total.toLocaleString("en-IN")} credited to Electronic Cash Ledger`
      );

      return NextResponse.json({
        ok: true,
        cpin,
        total,
        ledger: await ensureUserLedger(user.id),
      });
    }

    if (action === "FILE_GSTR1") {
      const fy = String(b.fy || "2026-27");
      const period = String(b.period || "November");
      const b2b = Math.max(0, Number(b.b2b || 0));
      const b2c = Math.max(0, Number(b.b2c || 0));
      const cdnr = Number(b.cdnr || 0);
      const rate = Number(b.rate || 18);

      const taxableValue = round2(b2b + b2c - cdnr);
      const outputTax = round2((taxableValue * rate) / 100);
      const arn = `SIM-AA331126${Math.floor(1000000 + Math.random() * 8999999)}`;

      await db
        .prepare(
          `INSERT INTO gst_returns_filed (user_id, return_type, fy, period, arn, taxable_value, output_tax, itc_claimed, cash_paid, payload_json, status)
           VALUES (?, 'GSTR-1', ?, ?, ?, ?, ?, 0, 0, ?, 'Filed (Simulated EVC)')
           ON CONFLICT(user_id, return_type, fy, period) DO UPDATE SET
             arn = excluded.arn,
             taxable_value = excluded.taxable_value,
             output_tax = excluded.output_tax,
             payload_json = excluded.payload_json,
             status = excluded.status,
             filed_at = CURRENT_TIMESTAMP`
        )
        .run(
          user.id,
          fy,
          period,
          arn,
          taxableValue,
          outputTax,
          JSON.stringify({ b2b, b2c, cdnr, rate })
        );

      await logActivity(user.id, 15, "GSTR-1 Filed (Simulated)", `${period} ${fy} · ARN: ${arn}`);

      return NextResponse.json({
        ok: true,
        arn,
        taxableValue,
        outputTax,
      });
    }

    if (action === "FILE_GSTR3B") {
      const fy = String(b.fy || "2026-27");
      const period = String(b.period || "November");
      const outIgst = Math.max(0, Number(b.outIgst || 0));
      const outCgst = Math.max(0, Number(b.outCgst || 0));
      const outSgst = Math.max(0, Number(b.outSgst || 0));
      const taxableValue = Math.max(0, Number(b.taxableValue || 0));

      const util = calculateItcUtilisation({
        itcIgst: ledger.credit_igst,
        itcCgst: ledger.credit_cgst,
        itcSgst: ledger.credit_sgst,
        outIgst,
        outCgst,
        outSgst,
      });

      if (
        util.cashIgst > ledger.cash_igst ||
        util.cashCgst > ledger.cash_cgst ||
        util.cashSgst > ledger.cash_sgst
      ) {
        return NextResponse.json(
          {
            error: `Insufficient Electronic Cash Ledger balance! Need Cash IGST ₹${util.cashIgst}, CGST ₹${util.cashCgst}, SGST ₹${util.cashSgst}. Create & pay a PMT-06 Challan first.`,
            shortfall: {
              igst: Math.max(0, round2(util.cashIgst - ledger.cash_igst)),
              cgst: Math.max(0, round2(util.cashCgst - ledger.cash_cgst)),
              sgst: Math.max(0, round2(util.cashSgst - ledger.cash_sgst)),
            },
          },
          { status: 400 }
        );
      }

      await db
        .prepare(
          `UPDATE gst_ledgers
           SET credit_igst = ?, credit_cgst = ?, credit_sgst = ?,
               cash_igst = cash_igst - ?, cash_cgst = cash_cgst - ?, cash_sgst = cash_sgst - ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE user_id = ?`
        )
        .run(
          util.closingItcIgst,
          util.closingItcCgst,
          util.closingItcSgst,
          util.cashIgst,
          util.cashCgst,
          util.cashSgst,
          user.id
        );

      const arn = `SIM-AB331126${Math.floor(1000000 + Math.random() * 8999999)}`;
      const totalOutputTax = round2(outIgst + outCgst + outSgst);

      await db
        .prepare(
          `INSERT INTO gst_returns_filed (user_id, return_type, fy, period, arn, taxable_value, output_tax, itc_claimed, cash_paid, payload_json, status)
           VALUES (?, 'GSTR-3B', ?, ?, ?, ?, ?, ?, ?, ?, 'Filed (Simulated EVC)')
           ON CONFLICT(user_id, return_type, fy, period) DO UPDATE SET
             arn = excluded.arn,
             taxable_value = excluded.taxable_value,
             output_tax = excluded.output_tax,
             itc_claimed = excluded.itc_claimed,
             cash_paid = excluded.cash_paid,
             payload_json = excluded.payload_json,
             status = excluded.status,
             filed_at = CURRENT_TIMESTAMP`
        )
        .run(
          user.id,
          fy,
          period,
          arn,
          taxableValue,
          totalOutputTax,
          util.totalItcUtilised,
          util.totalCashPayable,
          JSON.stringify({ outIgst, outCgst, outSgst, util })
        );

      await logActivity(
        user.id,
        15,
        "GSTR-3B Filed (Simulated)",
        `${period} ${fy} · ITC Used: ₹${util.totalItcUtilised} · Cash Paid: ₹${util.totalCashPayable} · ARN: ${arn}`
      );

      return NextResponse.json({
        ok: true,
        arn,
        util,
        ledger: await ensureUserLedger(user.id),
      });
    }

    if (action === "RESET_LEDGER") {
      await db
        .prepare(
          `UPDATE gst_ledgers
           SET cash_igst = 0, cash_cgst = 10000, cash_sgst = 10000,
               credit_igst = 40000, credit_cgst = 15000, credit_sgst = 15000,
               updated_at = CURRENT_TIMESTAMP
           WHERE user_id = ?`
        )
        .run(user.id);
      await db.prepare("DELETE FROM gst_returns_filed WHERE user_id = ?").run(user.id);
      await db.prepare("DELETE FROM gst_challans WHERE user_id = ?").run(user.id);
      return NextResponse.json({ ok: true, ledger: await ensureUserLedger(user.id) });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Portal returns API error:", err);
    return NextResponse.json({ error: "Operation failed." }, { status: 500 });
  }
}
