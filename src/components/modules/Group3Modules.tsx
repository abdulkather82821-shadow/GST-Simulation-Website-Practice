"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Plus,
  Printer,
  Trash2,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/client-api";
import { useAuth } from "@/components/AuthProvider";
import {
  calculateGst,
  estimateEwayBillValidityDays,
  formatINR,
  INDIAN_STATES,
  numberToIndianWords,
  round2,
  validateGstinFormat,
} from "@/lib/gst-engine";
import {
  downloadEwayBillPdf,
  downloadInvoicePdf,
} from "@/lib/pdf-generator";

/* ================= MODULE 10: TAX INVOICE / BILL OF SUPPLY ================= */
interface InvoiceItemDraft {
  description: string;
  hsn: string;
  qty: number;
  unitPrice: number;
  rate: number;
}

interface SavedInvoice {
  id: number;
  doc_type: string;
  invoice_no: string;
  invoice_date: string;
  supplier_name: string;
  supplier_gstin: string;
  supplier_state: string;
  supplier_address: string;
  customer_name: string;
  customer_gstin: string;
  customer_state: string;
  items_json: string;
  taxable_total: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  grand_total: number;
}

export function Module10TaxInvoice() {
  const { user } = useAuth();
  const [docType, setDocType] = useState<"TAX_INVOICE" | "BILL_OF_SUPPLY">("TAX_INVOICE");
  const [invoiceNo, setInvoiceNo] = useState("INV/26-27/0105");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-02");
  const [supplierName, setSupplierName] = useState("Sri Murugan Traders");
  const [supplierGstin, setSupplierGstin] = useState("33AABCS1429B1Z5");
  const [supplierState, setSupplierState] = useState("33");
  const [supplierAddress, setSupplierAddress] = useState("18, Bazaar Street, Salem, Tamil Nadu");
  const [customerName, setCustomerName] = useState("Madurai Retail Mart");
  const [customerGstin, setCustomerGstin] = useState("33AABCM7890C1Z2");
  const [customerState, setCustomerState] = useState("33");

  const [items, setItems] = useState<InvoiceItemDraft[]>([
    { description: "LED Smart Television 43\"", hsn: "8528", qty: 2, unitPrice: 25000, rate: 18 },
  ]);

  const [showPreview, setShowPreview] = useState(false);
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>([]);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadInvoices = () => {
    if (!user) return;
    apiFetch<{ invoices: SavedInvoice[] }>("/api/portal/invoices")
      .then((d) => setSavedInvoices(d.invoices))
      .catch(() => {});
  };

  useEffect(() => {
    loadInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const supplyMode = supplierState === customerState ? "INTRA" : "INTER";
  const supStateName = INDIAN_STATES.find((s) => s.code === supplierState)?.name || "";
  const custStateName = INDIAN_STATES.find((s) => s.code === customerState)?.name || "";

  const computedItems = items.map((it) => {
    const taxable = round2(Math.max(0, it.qty) * Math.max(0, it.unitPrice));
    const effectiveRate = docType === "BILL_OF_SUPPLY" ? 0 : it.rate;
    const g = calculateGst(taxable, effectiveRate, supplyMode);
    return {
      ...it,
      rate: effectiveRate,
      taxable,
      cgst: g.cgst,
      sgst: g.sgst,
      igst: g.igst,
      total: g.invoiceTotal,
    };
  });

  const taxableTotal = round2(computedItems.reduce((a, i) => a + i.taxable, 0));
  const cgstTotal = round2(computedItems.reduce((a, i) => a + i.cgst, 0));
  const sgstTotal = round2(computedItems.reduce((a, i) => a + i.sgst, 0));
  const igstTotal = round2(computedItems.reduce((a, i) => a + i.igst, 0));
  const grandTotal = round2(computedItems.reduce((a, i) => a + i.total, 0));

  const handleGenerate = async () => {
    setMsg(null);
    if (!supplierName.trim() || !customerName.trim() || !invoiceNo.trim()) {
      setMsg({ type: "err", text: "Supplier, Customer, and Invoice Number are required." });
      return;
    }
    if (supplierGstin && !validateGstinFormat(supplierGstin)) {
      setMsg({ type: "err", text: "Supplier GSTIN format looks invalid (e.g., 33AABCS1429B1Z5)." });
      return;
    }
    setShowPreview(true);
    if (!user) {
      setMsg({ type: "ok", text: "Invoice preview generated (Sign in to save records to your dashboard)." });
      return;
    }
    try {
      await apiFetch("/api/portal/invoices", {
        method: "POST",
        body: JSON.stringify({
          doc_type: docType,
          invoice_no: invoiceNo,
          invoice_date: invoiceDate,
          supplier_name: supplierName,
          supplier_gstin: supplierGstin,
          supplier_state: supStateName,
          supplier_address: supplierAddress,
          customer_name: customerName,
          customer_gstin: customerGstin || "Unregistered",
          customer_state: custStateName,
          items: computedItems,
          taxable_total: taxableTotal,
          cgst_total: cgstTotal,
          sgst_total: sgstTotal,
          igst_total: igstTotal,
          grand_total: grandTotal,
        }),
      });
      setMsg({ type: "ok", text: `${docType === "BILL_OF_SUPPLY" ? "Bill of Supply" : "Tax Invoice"} ${invoiceNo} generated and saved!` });
      loadInvoices();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Save failed" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {(["TAX_INVOICE", "BILL_OF_SUPPLY"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setDocType(t)}
                className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                  docType === t
                    ? "bg-[#0B1E3D] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t === "TAX_INVOICE" ? "Tax Invoice (Sec 31(1))" : "Bill of Supply (Sec 31(3)(c))"}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded">
            Mode: {supplyMode === "INTRA" ? "Intra-State (CGST + SGST)" : "Inter-State (IGST)"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice No *</label>
            <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Date</label>
            <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier Name *</label>
            <input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier GSTIN</label>
            <input value={supplierGstin} onChange={(e) => setSupplierGstin(e.target.value.toUpperCase())} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier State</label>
            <select value={supplierState} onChange={(e) => setSupplierState(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white">
              {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier Address</label>
            <input value={supplierAddress} onChange={(e) => setSupplierAddress(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer Name *</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Customer GSTIN & Place of Supply</label>
            <div className="flex gap-1.5">
              <input value={customerGstin} onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())} placeholder="Optional" className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded font-mono" />
              <select value={customerState} onChange={(e) => setCustomerState(e.target.value)} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
                {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.code} - {s.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0B1E3D]">Line Items</span>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { description: "Accessories", hsn: "8517", qty: 1, unitPrice: 1000, rate: 18 }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Line Item
            </button>
          </div>
          {items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-[#F3F7FC] p-2 rounded border border-blue-100">
              <input value={it.description} onChange={(e) => setItems((prev) => prev.map((r, i) => i === idx ? { ...r, description: e.target.value } : r))} placeholder="Description" className="col-span-4 px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
              <input value={it.hsn} onChange={(e) => setItems((prev) => prev.map((r, i) => i === idx ? { ...r, hsn: e.target.value } : r))} placeholder="HSN/SAC" className="col-span-2 px-2 py-1 text-xs border border-slate-300 rounded bg-white font-mono" />
              <input type="number" value={it.qty} onChange={(e) => setItems((prev) => prev.map((r, i) => i === idx ? { ...r, qty: Number(e.target.value) || 0 } : r))} placeholder="Qty" className="col-span-2 px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
              <input type="number" value={it.unitPrice} onChange={(e) => setItems((prev) => prev.map((r, i) => i === idx ? { ...r, unitPrice: Number(e.target.value) || 0 } : r))} placeholder="Unit Price" className="col-span-2 px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
              <select
                disabled={docType === "BILL_OF_SUPPLY"}
                value={docType === "BILL_OF_SUPPLY" ? 0 : it.rate}
                onChange={(e) => setItems((prev) => prev.map((r, i) => i === idx ? { ...r, rate: Number(e.target.value) } : r))}
                className="col-span-1 px-1 py-1 text-xs border border-slate-300 rounded bg-white"
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
              {items.length > 1 && (
                <button type="button" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="col-span-1 text-red-600 flex justify-center cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {msg && (
          <div className={`p-2.5 rounded border text-xs flex items-center gap-2 ${msg.type === "ok" ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`}>
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleGenerate} className="inline-flex items-center gap-1.5 bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
            Generate & Save Invoice
          </button>
          <button type="button" onClick={() => setShowPreview((v) => !v)} className="inline-flex items-center gap-1.5 bg-blue-100 hover:bg-blue-200 text-blue-900 text-xs font-semibold px-3.5 py-2 rounded cursor-pointer">
            <Eye className="w-4 h-4" /> {showPreview ? "Hide Preview" : "Preview Invoice"}
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold px-3.5 py-2 rounded cursor-pointer">
            <Printer className="w-4 h-4" /> Print
          </button>
          <button
            type="button"
            onClick={() =>
              downloadInvoicePdf({
                doc_type: docType,
                invoice_no: invoiceNo,
                invoice_date: invoiceDate,
                supplier_name: supplierName,
                supplier_gstin: supplierGstin,
                supplier_state: supStateName,
                supplier_address: supplierAddress,
                customer_name: customerName,
                customer_gstin: customerGstin,
                customer_state: custStateName,
                items: computedItems,
                taxable_total: taxableTotal,
                cgst_total: cgstTotal,
                sgst_total: sgstTotal,
                igst_total: igstTotal,
                grand_total: grandTotal,
                amountWords: numberToIndianWords(grandTotal),
              })
            }
            className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded cursor-pointer ml-auto"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Live Invoice Preview */}
      {showPreview && (
        <div className="bg-white border-2 border-[#0B1E3D] rounded-lg p-5 space-y-4 shadow-md">
          <div className="bg-red-50 border border-red-300 text-red-800 text-center text-[11px] font-bold py-1 rounded">
            EDUCATIONAL SAMPLE – NOT VALID FOR ACTUAL GST FILING
          </div>
          <div className="flex flex-wrap justify-between border-b border-slate-200 pb-3 text-xs">
            <div>
              <div className="text-base font-bold text-[#0B1E3D]">{supplierName}</div>
              <div>GSTIN: <span className="font-mono">{supplierGstin}</span></div>
              <div>{supplierAddress} ({supStateName})</div>
            </div>
            <div className="text-right">
              <div className="text-base font-bold text-blue-900">
                {docType === "BILL_OF_SUPPLY" ? "BILL OF SUPPLY" : "TAX INVOICE"}
              </div>
              <div>Invoice No: <strong className="font-mono">{invoiceNo}</strong></div>
              <div>Date: {invoiceDate}</div>
            </div>
          </div>
          <div className="text-xs bg-[#F3F7FC] p-2.5 rounded">
            <strong>Billed To:</strong> {customerName} · GSTIN: {customerGstin || "Unregistered"} · Place of Supply: {custStateName}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-slate-200">
              <thead className="bg-[#0B1E3D] text-white">
                <tr>
                  <th className="p-2 text-left">Description</th>
                  <th className="p-2">HSN/SAC</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Rate</th>
                  <th className="p-2">Taxable</th>
                  <th className="p-2">CGST</th>
                  <th className="p-2">SGST</th>
                  <th className="p-2">IGST</th>
                  <th className="p-2">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {computedItems.map((it, i) => (
                  <tr key={i}>
                    <td className="p-2">{it.description}</td>
                    <td className="p-2 text-center font-mono">{it.hsn}</td>
                    <td className="p-2 text-center">{it.qty}</td>
                    <td className="p-2 text-right">{formatINR(it.unitPrice)}</td>
                    <td className="p-2 text-right">{formatINR(it.taxable)}</td>
                    <td className="p-2 text-right">{formatINR(it.cgst)}</td>
                    <td className="p-2 text-right">{formatINR(it.sgst)}</td>
                    <td className="p-2 text-right">{formatINR(it.igst)}</td>
                    <td className="p-2 text-right font-bold">{formatINR(it.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap justify-between items-center text-xs pt-2 border-t border-slate-200">
            <div><strong>Amount in Words:</strong> {numberToIndianWords(grandTotal)}</div>
            <div className="text-base font-bold text-[#0B1E3D]">Grand Total: {formatINR(grandTotal)}</div>
          </div>
        </div>
      )}

      {/* Saved Invoices */}
      {savedInvoices.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-[#EBF2FA] px-4 py-2 text-xs font-bold text-[#0B1E3D] uppercase">
            Recently Generated Sample Invoices ({savedInvoices.length})
          </div>
          <div className="divide-y divide-slate-100">
            {savedInvoices.slice(0, 5).map((inv) => (
              <div key={inv.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong className="font-mono">{inv.invoice_no}</strong> · {inv.customer_name} ({inv.invoice_date})
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">{formatINR(inv.grand_total)}</span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadInvoicePdf({
                        ...inv,
                        items: JSON.parse(inv.items_json),
                        amountWords: numberToIndianWords(inv.grand_total),
                      })
                    }
                    className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                  >
                    Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= MODULE 11: DEBIT AND CREDIT NOTES ================= */
export function Module11DebitCreditNotes() {
  const [origInvNo, setOrigInvNo] = useState("INV-204");
  const [origTaxable, setOrigTaxable] = useState(100000);
  const [noteType, setNoteType] = useState<"CREDIT_NOTE" | "DEBIT_NOTE">("CREDIT_NOTE");
  const [reason, setReason] = useState("Sales Return of Defective Goods");
  const [adjValue, setAdjValue] = useState(20000);
  const [gstRate, setGstRate] = useState(5);
  const [supplyType, setSupplyType] = useState<"INTRA" | "INTER">("INTER");

  const origCalc = calculateGst(origTaxable, gstRate, supplyType);
  const adjCalc = calculateGst(adjValue, gstRate, supplyType);

  const revisedTaxable =
    noteType === "CREDIT_NOTE"
      ? Math.max(0, origTaxable - adjValue)
      : origTaxable + adjValue;
  const revisedTotal =
    noteType === "CREDIT_NOTE"
      ? Math.max(0, origCalc.invoiceTotal - adjCalc.invoiceTotal)
      : origCalc.invoiceTotal + adjCalc.invoiceTotal;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Original Invoice No</label>
          <input value={origInvNo} onChange={(e) => setOrigInvNo(e.target.value)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded font-mono" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Original Taxable Value (₹)</label>
          <input type="number" value={origTaxable} onChange={(e) => setOrigTaxable(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Note Type</label>
          <select value={noteType} onChange={(e) => setNoteType(e.target.value as "CREDIT_NOTE" | "DEBIT_NOTE")} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-white">
            <option value="CREDIT_NOTE">Credit Note (Reduces Tax / Sales Return / Excess Billing)</option>
            <option value="DEBIT_NOTE">Debit Note (Increases Tax / Short Billing)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Adjustment</label>
          <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-white">
            <option>Sales Return of Defective Goods</option>
            <option>Excess Billing / Overcharging in Original Invoice</option>
            <option>Post-Supply Agreed Discount</option>
            <option>Short Billing / Upward Price Revision</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Taxable Value (₹)</label>
          <input type="number" value={adjValue} onChange={(e) => setAdjValue(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">GST Rate & Supply Type</label>
          <div className="flex gap-2">
            <select value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
              <option value={5}>5%</option>
              <option value={12}>12%</option>
              <option value={18}>18%</option>
              <option value={28}>28%</option>
            </select>
            <select value={supplyType} onChange={(e) => setSupplyType(e.target.value as "INTRA" | "INTER")} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
              <option value="INTRA">Intra-state</option>
              <option value="INTER">Inter-state</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Original Invoice Total</div>
          <div className="text-base font-bold">{formatINR(origCalc.invoiceTotal)}</div>
        </div>
        <div className={`p-3 rounded border ${noteType === "CREDIT_NOTE" ? "bg-red-50 border-red-200" : "bg-emerald-50 border-emerald-200"}`}>
          <div className="text-[11px] font-semibold">GST Adjustment ({noteType === "CREDIT_NOTE" ? "Reduction" : "Addition"})</div>
          <div className="text-base font-bold">{noteType === "CREDIT_NOTE" ? "-" : "+"}{formatINR(adjCalc.totalGst)}</div>
        </div>
        <div className="bg-[#F3F7FC] p-3 rounded border border-blue-200">
          <div className="text-[11px] text-slate-500">Revised Net Taxable Value</div>
          <div className="text-base font-bold text-[#0B1E3D]">{formatINR(revisedTaxable)}</div>
        </div>
        <div className="bg-[#0B1E3D] text-white p-3 rounded">
          <div className="text-[11px] text-sky-200">Revised Invoice Summary</div>
          <div className="text-base font-bold">{formatINR(revisedTotal)}</div>
        </div>
      </div>
    </div>
  );
}

/* ================= MODULE 12: PAYMENT / RECEIPT VOUCHERS ================= */
export function Module12Vouchers() {
  const [voucherType, setVoucherType] = useState<"RECEIPT" | "PAYMENT">("PAYMENT");
  const [supplier, setSupplier] = useState("Sri Balaji Transport (Unregistered GTA)");
  const [recipient, setRecipient] = useState("Mehta Logistics & Manufacturing (Registered)");
  const [desc, setDesc] = useState("Road Freight Transport Services u/s 9(3) RCM");
  const [amount, setAmount] = useState(40000);
  const [rate, setRate] = useState(5);
  const [supplyType, setSupplyType] = useState<"INTRA" | "INTER">("INTRA");
  const [generatedVoucher, setGeneratedVoucher] = useState<string | null>(null);

  const calc = calculateGst(amount, rate, supplyType);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setVoucherType("PAYMENT");
            setDesc("Road Freight Transport Services u/s 9(3) RCM");
            setRate(5);
          }}
          className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${voucherType === "PAYMENT" ? "bg-[#0B1E3D] text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Payment Voucher (RCM u/s 31(3)(g))
        </button>
        <button
          type="button"
          onClick={() => {
            setVoucherType("RECEIPT");
            setDesc("Advance Received for Accounting & Advisory Services");
            setRate(18);
          }}
          className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${voucherType === "RECEIPT" ? "bg-[#0B1E3D] text-white" : "bg-slate-100 text-slate-700"}`}
        >
          Receipt Voucher (Advance u/s 31(3)(d))
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier Details</label>
          <input value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Details</label>
          <input value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Description of Supply</label>
          <input value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {voucherType === "PAYMENT" ? "RCM Supply Value (₹)" : "Advance Amount Received (₹)"}
          </label>
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">GST Rate (%)</label>
          <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-white">
            <option value={5}>5%</option>
            <option value={12}>12%</option>
            <option value={18}>18%</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Supply Type</label>
          <select value={supplyType} onChange={(e) => setSupplyType(e.target.value as "INTRA" | "INTER")} className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-white">
            <option value="INTRA">Intra-state (CGST + SGST)</option>
            <option value="INTER">Inter-state (IGST)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F3F7FC] p-3 rounded border border-blue-200 text-xs">
        <div>
          <strong>Tax Liability ({voucherType === "PAYMENT" ? "Payable by Recipient in Cash under RCM" : "Payable on Advance Receipt"}):</strong>{" "}
          CGST {formatINR(calc.cgst)} | SGST {formatINR(calc.sgst)} | IGST {formatINR(calc.igst)} | Total Tax: <strong>{formatINR(calc.totalGst)}</strong>
        </div>
        <button
          type="button"
          onClick={() => setGeneratedVoucher(`SIM-${voucherType === "PAYMENT" ? "PV" : "RV"}-${Math.floor(10000 + Math.random() * 90000)}`)}
          className="bg-[#0B1E3D] hover:bg-blue-900 text-white px-3.5 py-2 rounded font-semibold cursor-pointer"
        >
          Generate Sample {voucherType === "PAYMENT" ? "Payment" : "Receipt"} Voucher
        </button>
      </div>

      {generatedVoucher && (
        <div className="border-2 border-emerald-600 bg-emerald-50/50 rounded p-4 text-xs space-y-1">
          <div className="font-bold text-emerald-900 text-sm">
            {voucherType === "PAYMENT" ? "SAMPLE PAYMENT VOUCHER (RCM)" : "SAMPLE RECEIPT VOUCHER (ADVANCE)"} · No: {generatedVoucher}
          </div>
          <div><strong>Supplier:</strong> {supplier} | <strong>Recipient:</strong> {recipient}</div>
          <div><strong>Particulars:</strong> {desc} | <strong>Value:</strong> {formatINR(amount)} | <strong>Tax Liability:</strong> {formatINR(calc.totalGst)}</div>
          <div className="text-[11px] text-red-700 font-bold pt-1">EDUCATIONAL SAMPLE – NOT VALID FOR ACTUAL GST FILING</div>
        </div>
      )}
    </div>
  );
}

/* ================= MODULE 13: E-WAY BILL SIMULATION ================= */
interface EwbRow {
  id: number;
  ewb_no: string;
  supplier_name: string;
  supplier_gstin: string;
  recipient_name: string;
  recipient_gstin: string;
  invoice_no: string;
  goods_desc: string;
  hsn_code: string;
  goods_value: number;
  transporter_name: string;
  vehicle_no: string;
  distance_km: number;
  transport_mode: string;
  validity_days: number;
  status: string;
  amend_history_json: string;
}

export function Module13EwayBill() {
  const { user } = useAuth();
  const [supplierName, setSupplierName] = useState("Bharat Steel Distributors");
  const [supplierGstin, setSupplierGstin] = useState("20AABCB1234D1Z5");
  const [recipientName, setRecipientName] = useState("Eastern Infra Projects");
  const [recipientGstin, setRecipientGstin] = useState("19AABCE9876M1Z1");
  const [invoiceNo, setInvoiceNo] = useState("BSD/26-27/442");
  const [goodsDesc, setGoodsDesc] = useState("TMT Steel Rods");
  const [hsnCode, setHsnCode] = useState("7214");
  const [goodsValue, setGoodsValue] = useState(70800);
  const [transporterName, setTransporterName] = useState("SafeCargo Roadlines");
  const [vehicleNo, setVehicleNo] = useState("JH-01-CD-4590");
  const [distanceKm, setDistanceKm] = useState(450);
  const [transportMode, setTransportMode] = useState("Road");

  const [list, setList] = useState<EwbRow[]>([]);
  const [amendId, setAmendId] = useState<number | null>(null);
  const [newVehicle, setNewVehicle] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadList = () => {
    if (!user) return;
    apiFetch<{ ewaybills: EwbRow[] }>("/api/portal/ewaybills")
      .then((d) => setList(d.ewaybills))
      .catch(() => {});
  };

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const estDays = estimateEwayBillValidityDays(distanceKm, false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!user) {
      setMsg({ type: "err", text: "Please log in to generate and track sample E-Way Bills." });
      return;
    }
    try {
      const res = await apiFetch<{ ewaybill: EwbRow }>("/api/portal/ewaybills", {
        method: "POST",
        body: JSON.stringify({
          supplier_name: supplierName,
          supplier_gstin: supplierGstin,
          recipient_name: recipientName,
          recipient_gstin: recipientGstin,
          invoice_no: invoiceNo,
          goods_desc: goodsDesc,
          hsn_code: hsnCode,
          goods_value: goodsValue,
          transporter_name: transporterName,
          vehicle_no: vehicleNo,
          distance_km: distanceKm,
          transport_mode: transportMode,
        }),
      });
      setMsg({
        type: "ok",
        text: `Generated Sample E-Way Bill: ${res.ewaybill.ewb_no} (Validity: ${res.ewaybill.validity_days} day(s))`,
      });
      loadList();
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Failed" });
    }
  };

  const handleAmend = async (id: number) => {
    if (!newVehicle.trim()) return;
    try {
      await apiFetch("/api/portal/ewaybills", {
        method: "PATCH",
        body: JSON.stringify({ id, action: "AMEND_VEHICLE", vehicle_no: newVehicle }),
      });
      setAmendId(null);
      setNewVehicle("");
      loadList();
      setMsg({ type: "ok", text: "Part-B Vehicle Number updated successfully." });
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Amend failed" });
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await apiFetch("/api/portal/ewaybills", {
        method: "PATCH",
        body: JSON.stringify({ id, action: "CANCEL", reason: "Simulated classroom cancellation" }),
      });
      loadList();
      setMsg({ type: "ok", text: "Sample E-Way Bill cancelled." });
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Cancel failed" });
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleGenerate} className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[#0B1E3D] flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-700" />
            Mock E-Way Bill Generation (Form EWB-01)
          </h4>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded ${goodsValue > 50000 ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700"}`}>
            {goodsValue > 50000 ? "Mandatory (> ₹50,000)" : "Optional (<= ₹50,000)"} · Est. Validity: {estDays} Day(s)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier Name</label>
            <input value={supplierName} onChange={(e) => setSupplierName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier GSTIN</label>
            <input value={supplierGstin} onChange={(e) => setSupplierGstin(e.target.value.toUpperCase())} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Name</label>
            <input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient GSTIN</label>
            <input value={recipientGstin} onChange={(e) => setRecipientGstin(e.target.value.toUpperCase())} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice No</label>
            <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Goods Description & HSN</label>
            <div className="flex gap-1.5">
              <input value={goodsDesc} onChange={(e) => setGoodsDesc(e.target.value)} className="w-2/3 px-2 py-1.5 text-xs border border-slate-300 rounded" />
              <input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} className="w-1/3 px-2 py-1.5 text-xs border border-slate-300 rounded font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Consignment Value incl. GST (₹)</label>
            <input type="number" value={goodsValue} onChange={(e) => setGoodsValue(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Transport Mode & Distance (km)</label>
            <div className="flex gap-1.5">
              <select value={transportMode} onChange={(e) => setTransportMode(e.target.value)} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
                <option>Road</option>
                <option>Rail</option>
                <option>Air</option>
                <option>Ship</option>
              </select>
              <input type="number" min={1} value={distanceKm} onChange={(e) => setDistanceKm(Number(e.target.value) || 1)} className="w-1/2 px-2 py-1.5 text-xs border border-slate-300 rounded" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Transporter Name</label>
            <input value={transporterName} onChange={(e) => setTransporterName(e.target.value)} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Number (Part-B)</label>
            <input value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value.toUpperCase())} className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono uppercase" />
          </div>
        </div>

        {msg && (
          <div className={`p-2.5 rounded border text-xs flex items-center gap-2 ${msg.type === "ok" ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-red-50 border-red-300 text-red-900"}`}>
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {msg.text}
          </div>
        )}

        <button type="submit" className="bg-[#0B1E3D] hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer">
          Generate Sample E-Way Bill
        </button>
      </form>

      {/* Active & Historical Sample E-Way Bills */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-[#EBF2FA] px-4 py-2.5 border-b border-blue-200 text-xs font-bold text-[#0B1E3D] uppercase">
          Generated Sample E-Way Bills ({list.length})
        </div>
        {list.length === 0 ? (
          <p className="p-4 text-xs text-slate-500">No sample E-Way Bills generated yet.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {list.map((ewb) => (
              <div key={ewb.id} className="p-3 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#0B1E3D]">{ewb.ewb_no}</span>{" "}
                    <span className={`ml-2 px-2 py-0.5 rounded font-semibold ${ewb.status.includes("Cancelled") ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"}`}>
                      {ewb.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {!ewb.status.includes("Cancelled") && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setAmendId(ewb.id);
                            setNewVehicle(ewb.vehicle_no);
                          }}
                          className="px-2 py-1 bg-blue-100 text-blue-900 rounded hover:bg-blue-200 font-semibold cursor-pointer"
                        >
                          Amend Part-B
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(ewb.id)}
                          className="px-2 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => downloadEwayBillPdf(ewb)}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-700 text-white rounded hover:bg-emerald-800 font-semibold cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </button>
                  </div>
                </div>
                <div className="text-slate-600">
                  {ewb.supplier_name} → {ewb.recipient_name} | Value: <strong>{formatINR(ewb.goods_value)}</strong> | Vehicle: <strong className="font-mono">{ewb.vehicle_no}</strong> | {ewb.distance_km} km ({ewb.validity_days}d validity)
                </div>
                {amendId === ewb.id && (
                  <div className="flex items-center gap-2 bg-blue-50 p-2 rounded">
                    <input
                      value={newVehicle}
                      onChange={(e) => setNewVehicle(e.target.value.toUpperCase())}
                      placeholder="New Vehicle No"
                      className="px-2 py-1 border border-slate-300 rounded font-mono bg-white"
                    />
                    <button type="button" onClick={() => handleAmend(ewb.id)} className="px-3 py-1 bg-[#0B1E3D] text-white rounded font-semibold cursor-pointer">
                      Save Part-B Update
                    </button>
                    <button type="button" onClick={() => setAmendId(null)} className="px-2 py-1 text-slate-600 cursor-pointer">
                      Close
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
