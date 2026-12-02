"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Download, PlusCircle } from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "@/components/AuthProvider";
import {
  calculateItcApportionment,
  calculateItcUtilisation,
  calculateValueOfSupply,
  formatINR,
} from "@/lib/gst-engine";
import {
  downloadCalculationStatementPdf,
  downloadPaymentStatementPdf,
  downloadPurchaseAndItcPdf,
} from "@/lib/pdf-generator";

/* ================= MODULE 6: VALUE OF SUPPLY ================= */
export function Module6ValueOfSupply() {
  const [basicPrice, setBasicPrice] = useState(200000);
  const [packingCharges, setPackingCharges] = useState(8000);
  const [freight, setFreight] = useState(12000);
  const [incidentalExpenses, setIncidentalExpenses] = useState(5000);
  const [subsidyNonGovt, setSubsidyNonGovt] = useState(0);
  const [subsidyGovt, setSubsidyGovt] = useState(10000);
  const [invoiceDiscount, setInvoiceDiscount] = useState(15000);
  const [postSupplyDiscountAgreed, setPostSupplyDiscountAgreed] = useState(0);
  const [gstRate, setGstRate] = useState(18);
  const [supplyType, setSupplyType] = useState<"INTRA" | "INTER">("INTRA");

  const res = calculateValueOfSupply({
    basicPrice,
    packingCharges,
    freight,
    incidentalExpenses,
    subsidyNonGovt,
    subsidyGovt,
    invoiceDiscount,
    postSupplyDiscountAgreed,
    gstRate,
    supplyType,
  });

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { label: "Basic Price (₹)", val: basicPrice, set: setBasicPrice },
          { label: "Packing Charges u/s 15(2)(c) (₹)", val: packingCharges, set: setPackingCharges },
          { label: "Freight Arranged by Supplier (₹)", val: freight, set: setFreight },
          { label: "Incidental Expenses (₹)", val: incidentalExpenses, set: setIncidentalExpenses },
          { label: "Non-Govt Subsidy Included u/s 15(2)(e) (₹)", val: subsidyNonGovt, set: setSubsidyNonGovt },
          { label: "Govt Subsidy Excluded u/s 15(2)(e) (₹)", val: subsidyGovt, set: setSubsidyGovt },
          { label: "Pre-supply Invoice Discount u/s 15(3)(a) (₹)", val: invoiceDiscount, set: setInvoiceDiscount },
          { label: "Qualifying Post-supply Discount (₹)", val: postSupplyDiscountAgreed, set: setPostSupplyDiscountAgreed },
        ].map((f) => (
          <div key={f.label}>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{f.label}</label>
            <input
              type="number"
              min={0}
              value={f.val}
              onChange={(e) => f.set(Number(e.target.value) || 0)}
              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded"
            />
          </div>
        ))}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            GST Rate & Supply Type
          </label>
          <div className="flex gap-2">
            <select
              value={gstRate}
              onChange={(e) => setGstRate(Number(e.target.value))}
              className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white"
            >
              <option value={5}>5%</option>
              <option value={12}>12%</option>
              <option value={18}>18%</option>
              <option value={28}>28%</option>
            </select>
            <select
              value={supplyType}
              onChange={(e) => setSupplyType(e.target.value as "INTRA" | "INTER")}
              className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white"
            >
              <option value="INTRA">Intra-state</option>
              <option value="INTER">Inter-state</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Additions u/s 15(2)</div>
          <div className="text-sm font-bold text-emerald-700">+{formatINR(res.additionsTotal)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Allowable Discounts</div>
          <div className="text-sm font-bold text-red-700">-{formatINR(res.deductionsTotal)}</div>
        </div>
        <div className="bg-blue-50 p-3 rounded border border-blue-300">
          <div className="text-[11px] text-blue-900 font-semibold">Taxable Value</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(res.taxableValue)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Total GST ({gstRate}%)</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(res.totalGst)}</div>
        </div>
        <div className="bg-[#0B1E3D] text-white p-3 rounded">
          <div className="text-[11px] text-sky-200">Invoice Total</div>
          <div className="text-base font-bold">{formatINR(res.invoiceTotal)}</div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            downloadCalculationStatementPdf({
              title: "Module 6 - Section 15 Value of Supply",
              description: "Transaction Valuation under Section 15 CGST Act",
              hsnSac: "N/A",
              supplyType: supplyType === "INTRA" ? "Intra-state" : "Inter-state",
              taxableValue: res.taxableValue,
              rate: gstRate,
              cgst: res.cgst,
              sgst: res.sgst,
              igst: res.igst,
              totalGst: res.totalGst,
              invoiceTotal: res.invoiceTotal,
              notes: [
                `Basic Price: Rs. ${basicPrice} | Additions u/s 15(2): Rs. ${res.additionsTotal} | Discounts u/s 15(3): Rs. ${res.deductionsTotal}`,
                `Central/State Govt Subsidy (Rs. ${res.govtSubsidyExcluded}) excluded u/s 15(2)(e).`,
              ],
            })
          }
          className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Valuation Statement PDF
        </button>
      </div>
    </div>
  );
}

/* ================= MODULE 7: INPUT TAX CREDIT (ITC) ================= */
interface PurchaseRow {
  id: number;
  vendor_name: string;
  vendor_gstin: string;
  invoice_no: string;
  invoice_date: string;
  description: string;
  taxable_value: number;
  gst_paid: number;
  has_invoice: number;
  goods_received: number;
  in_gstr2b: number;
  paid_180_days: number;
  blocked_category: string;
  eligible_itc: number;
}

export function Module7InputTaxCredit() {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [vendorName, setVendorName] = useState("Sri Lakshmi Stationery & IT");
  const [vendorGstin, setVendorGstin] = useState("33AABCL5566M1Z9");
  const [invoiceNo, setInvoiceNo] = useState("SL/26-27/309");
  const [invoiceDate, setInvoiceDate] = useState("2026-11-28");
  const [description, setDescription] = useState("Office Laser Printer");
  const [taxableValue, setTaxableValue] = useState(40000);
  const [gstPaid, setGstPaid] = useState(7200);
  const [hasInvoice, setHasInvoice] = useState(true);
  const [goodsReceived, setGoodsReceived] = useState(true);
  const [inGstr2b, setInGstr2b] = useState(true);
  const [paid180Days, setPaid180Days] = useState(true);
  const [blockedCategory, setBlockedCategory] = useState("NONE");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadPurchases = () => {
    if (!user) return;
    apiFetch<{ purchases: PurchaseRow[] }>("/api/portal/purchases")
      .then((d) => setPurchases(d.purchases))
      .catch(() => {});
  };

  useEffect(() => {
    loadPurchases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const previewEligible =
    hasInvoice && goodsReceived && inGstr2b && paid180Days && blockedCategory === "NONE"
      ? gstPaid
      : 0;

  const handleAddPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!user) {
      setMsg({ type: "err", text: "Please log in to save entries to the Purchase Register." });
      return;
    }
    try {
      await apiFetch("/api/portal/purchases", {
        method: "POST",
        body: JSON.stringify({
          vendor_name: vendorName,
          vendor_gstin: vendorGstin,
          invoice_no: invoiceNo,
          invoice_date: invoiceDate,
          description,
          taxable_value: taxableValue,
          gst_paid: gstPaid,
          has_invoice: hasInvoice,
          goods_received: goodsReceived,
          in_gstr2b: inGstr2b,
          paid_180_days: paid180Days,
          blocked_category: blockedCategory,
        }),
      });
      setMsg({
        type: "ok",
        text: `Purchase entry recorded. Eligible ITC determined: ${formatINR(previewEligible)}`,
      });
      loadPurchases();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    }
  };

  const totalGstPaid = purchases.reduce((a, p) => a + p.gst_paid, 0);
  const totalEligible = purchases.reduce((a, p) => a + p.eligible_itc, 0);
  const totalBlocked = totalGstPaid - totalEligible;

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddPurchase} className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <h4 className="text-sm font-bold text-[#0B1E3D]">
          Inward Supply & Section 16 / 17(5) ITC Eligibility Screener
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor Name</label>
            <input value={vendorName} onChange={(e) => setVendorName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor GSTIN</label>
            <input value={vendorGstin} onChange={(e) => setVendorGstin(e.target.value.toUpperCase())} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice No & Date</label>
            <div className="flex gap-1.5">
              <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded" />
              <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Item / Service</label>
            <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Taxable Value (₹)</label>
            <input type="number" value={taxableValue} onChange={(e) => setTaxableValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GST Paid on Purchase (₹)</label>
            <input type="number" value={gstPaid} onChange={(e) => setGstPaid(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Section 17(5) Blocked Credit Check</label>
            <select value={blockedCategory} onChange={(e) => setBlockedCategory(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white">
              <option value="NONE">Eligible Business Use (Not Blocked u/s 17(5))</option>
              <option value="MOTOR_VEHICLE">Blocked: Motor Vehicle &lt;=13 seats u/s 17(5)(a)</option>
              <option value="FOOD_CATERING">Blocked: Food / Beverages / Outdoor Catering u/s 17(5)(b)</option>
              <option value="CLUB_MEMBERSHIP">Blocked: Club / Health / Fitness Membership u/s 17(5)(b)</option>
              <option value="PERSONAL_USE">Blocked: Personal Consumption u/s 17(5)(g)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F3F7FC] p-3 rounded border border-blue-100 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasInvoice} onChange={(e) => setHasInvoice(e.target.checked)} />
            Valid Tax Invoice (16(2)(a))
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={inGstr2b} onChange={(e) => setInGstr2b(e.target.checked)} />
            Reflected in GSTR-2B (16(2)(aa))
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={goodsReceived} onChange={(e) => setGoodsReceived(e.target.checked)} />
            Goods/Services Received (16(2)(b))
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={paid180Days} onChange={(e) => setPaid180Days(e.target.checked)} />
            Paid within 180 Days
          </label>
        </div>

        {msg && (
          <div className={`p-2.5 rounded border text-xs flex items-center gap-2 ${msg.type === "ok" ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`}>
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold">
            Screener Determination:{" "}
            <span className={previewEligible > 0 ? "text-emerald-700" : "text-red-700"}>
              {previewEligible > 0 ? `Eligible ITC = ${formatINR(previewEligible)}` : "Ineligible / Blocked (₹0.00)"}
            </span>
          </div>
          <button type="submit" className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
            <PlusCircle className="w-4 h-4" />
            Add to Purchase Register
          </button>
        </div>
      </form>

      {/* Summary & Register Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#0B1E3D] uppercase">
            Purchase Register & ITC Summary ({purchases.length} entries)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => downloadPurchaseAndItcPdf(purchases, "PURCHASE_REGISTER")}
              className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold px-2.5 py-1 rounded cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Purchase Register PDF
            </button>
            <button
              type="button"
              onClick={() => downloadPurchaseAndItcPdf(purchases, "ITC_STATEMENT")}
              className="inline-flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1 rounded cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> ITC Statement PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border-b border-slate-200 text-xs">
          <div><span className="text-slate-500">Total GST Paid:</span> <strong>{formatINR(totalGstPaid)}</strong></div>
          <div><span className="text-slate-500">Blocked / Ineligible:</span> <strong className="text-red-700">{formatINR(totalBlocked)}</strong></div>
          <div><span className="text-slate-500">Net Eligible ITC:</span> <strong className="text-emerald-700">{formatINR(totalEligible)}</strong></div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-2.5">Vendor & Invoice</th>
                <th className="p-2.5">Description</th>
                <th className="p-2.5">GST Paid</th>
                <th className="p-2.5">Verification</th>
                <th className="p-2.5">Eligible ITC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((p) => (
                <tr key={p.id}>
                  <td className="p-2.5">
                    <div className="font-semibold">{p.vendor_name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{p.invoice_no} · {p.vendor_gstin}</div>
                  </td>
                  <td className="p-2.5">{p.description}</td>
                  <td className="p-2.5 font-semibold">{formatINR(p.gst_paid)}</td>
                  <td className="p-2.5">
                    <span className={`px-2 py-0.5 rounded font-semibold ${p.eligible_itc > 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                      {p.blocked_category === "NONE" ? (p.eligible_itc > 0 ? "Eligible" : "Sec 16 Unmet") : `Blocked (${p.blocked_category})`}
                    </span>
                  </td>
                  <td className="p-2.5 font-bold text-[#0B1E3D]">{formatINR(p.eligible_itc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ================= MODULE 8: ITC APPORTIONMENT ================= */
export function Module8ItcApportionment() {
  const [commonCredit, setCommonCredit] = useState(100000);
  const [nonBusinessPercent, setNonBusinessPercent] = useState(5);
  const [exemptTurnover, setExemptTurnover] = useState(1500000);
  const [totalTurnover, setTotalTurnover] = useState(5000000);

  const res = calculateItcApportionment({
    commonCredit,
    nonBusinessPercent,
    exemptTurnover,
    totalTurnover,
  });

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Common Input Credit C2 (₹)</label>
          <input type="number" value={commonCredit} onChange={(e) => setCommonCredit(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Non-Business Usage % (Rule 42 = 5%)</label>
          <input type="number" value={nonBusinessPercent} onChange={(e) => setNonBusinessPercent(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Exempt Turnover E (₹)</label>
          <input type="number" value={exemptTurnover} onChange={(e) => setExemptTurnover(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Total Turnover F (₹)</label>
          <input type="number" value={totalTurnover} onChange={(e) => setTotalTurnover(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-red-50 border border-red-200 rounded p-3">
          <div className="text-[11px] text-red-800 font-semibold">D1 (Exempt Reversal)</div>
          <div className="text-base font-bold text-red-900">{formatINR(res.exemptTurnoverReversal)}</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded p-3">
          <div className="text-[11px] text-red-800 font-semibold">D2 (Non-business Reversal)</div>
          <div className="text-base font-bold text-red-900">{formatINR(res.nonBusinessReversal)}</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded p-3">
          <div className="text-[11px] text-amber-800 font-semibold">Total ITC Reversed</div>
          <div className="text-base font-bold text-amber-900">{formatINR(res.totalReversal)}</div>
        </div>
        <div className="bg-emerald-700 text-white rounded p-3">
          <div className="text-[11px] text-emerald-100 font-semibold">Net Eligible ITC</div>
          <div className="text-base font-bold">{formatINR(res.eligibleItc)}</div>
        </div>
      </div>
    </div>
  );
}

/* ================= MODULE 9: ITC UTILISATION ================= */
export function Module9ItcUtilisation() {
  const [itcIgst, setItcIgst] = useState(40000);
  const [itcCgst, setItcCgst] = useState(15000);
  const [itcSgst, setItcSgst] = useState(15000);

  const [outIgst, setOutIgst] = useState(25000);
  const [outCgst, setOutCgst] = useState(30000);
  const [outSgst, setOutSgst] = useState(20000);

  const [igstCrossOrder, setIgstCrossOrder] = useState<"CGST_FIRST" | "SGST_FIRST">("CGST_FIRST");

  const u = calculateItcUtilisation({
    itcIgst,
    itcCgst,
    itcSgst,
    outIgst,
    outCgst,
    outSgst,
    igstCrossOrder,
  });

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3 space-y-2">
          <div className="text-xs font-bold text-[#0B1E3D]">Electronic Credit Ledger (Available ITC)</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold">IGST Credit (₹)</label>
              <input type="number" value={itcIgst} onChange={(e) => setItcIgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
            <div>
              <label className="text-[11px] font-semibold">CGST Credit (₹)</label>
              <input type="number" value={itcCgst} onChange={(e) => setItcCgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
            <div>
              <label className="text-[11px] font-semibold">SGST Credit (₹)</label>
              <input type="number" value={itcSgst} onChange={(e) => setItcSgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
          </div>
        </div>

        <div className="bg-[#F3F7FC] border border-blue-200 rounded p-3 space-y-2">
          <div className="text-xs font-bold text-[#0B1E3D]">Output Tax Liability</div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-semibold">Output IGST (₹)</label>
              <input type="number" value={outIgst} onChange={(e) => setOutIgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
            <div>
              <label className="text-[11px] font-semibold">Output CGST (₹)</label>
              <input type="number" value={outCgst} onChange={(e) => setOutCgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
            <div>
              <label className="text-[11px] font-semibold">Output SGST (₹)</label>
              <input type="number" value={outSgst} onChange={(e) => setOutSgst(Number(e.target.value) || 0)} className="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">Rule 88A Balance IGST Order:</span>
          <select
            value={igstCrossOrder}
            onChange={(e) => setIgstCrossOrder(e.target.value as "CGST_FIRST" | "SGST_FIRST")}
            className="px-2.5 py-1 border border-slate-300 rounded bg-white"
          >
            <option value="CGST_FIRST">Output CGST First, then SGST</option>
            <option value="SGST_FIRST">Output SGST First, then CGST</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() =>
            downloadPaymentStatementPdf({
              outIgst,
              outCgst,
              outSgst,
              ...u,
            })
          }
          className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Download Payment Statement PDF
        </button>
      </div>

      {/* Statutory Offset Matrix */}
      <div className="overflow-x-auto border border-slate-200 rounded">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#0B1E3D] text-white">
            <tr>
              <th className="p-2.5">Output Head</th>
              <th className="p-2.5">Liability</th>
              <th className="p-2.5">Paid via IGST ITC</th>
              <th className="p-2.5">Paid via CGST ITC</th>
              <th className="p-2.5">Paid via SGST ITC</th>
              <th className="p-2.5">Cash Payable</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="p-2.5 font-bold">IGST</td>
              <td className="p-2.5">{formatINR(outIgst)}</td>
              <td className="p-2.5">{formatINR(u.igstToIgst)}</td>
              <td className="p-2.5">{formatINR(u.cgstToIgst)}</td>
              <td className="p-2.5">{formatINR(u.sgstToIgst)}</td>
              <td className="p-2.5 font-bold text-red-700">{formatINR(u.cashIgst)}</td>
            </tr>
            <tr>
              <td className="p-2.5 font-bold">CGST</td>
              <td className="p-2.5">{formatINR(outCgst)}</td>
              <td className="p-2.5">{formatINR(u.igstToCgst)}</td>
              <td className="p-2.5">{formatINR(u.cgstToCgst)}</td>
              <td className="p-2.5 text-slate-400">Not Permitted</td>
              <td className="p-2.5 font-bold text-red-700">{formatINR(u.cashCgst)}</td>
            </tr>
            <tr>
              <td className="p-2.5 font-bold">SGST</td>
              <td className="p-2.5">{formatINR(outSgst)}</td>
              <td className="p-2.5">{formatINR(u.igstToSgst)}</td>
              <td className="p-2.5 text-slate-400">Not Permitted</td>
              <td className="p-2.5">{formatINR(u.sgstToSgst)}</td>
              <td className="p-2.5 font-bold text-red-700">{formatINR(u.cashSgst)}</td>
            </tr>
            <tr className="bg-[#EBF2FA] font-bold">
              <td className="p-2.5">Closing Credit / Cash</td>
              <td className="p-2.5">Utilised: {formatINR(u.totalItcUtilised)}</td>
              <td className="p-2.5">Bal IGST: {formatINR(u.closingItcIgst)}</td>
              <td className="p-2.5">Bal CGST: {formatINR(u.closingItcCgst)}</td>
              <td className="p-2.5">Bal SGST: {formatINR(u.closingItcSgst)}</td>
              <td className="p-2.5 text-[#0B1E3D] text-sm">Cash: {formatINR(u.totalCashPayable)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
