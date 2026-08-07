'use client';

import { InvoiceWithRelations } from '../types';
import { WhatsAppButton } from '@/components/whatsapp-button';

interface InvoiceDetailModalProps {
  invoice: InvoiceWithRelations;
  onClose: () => void;
}

export function InvoiceDetailModal({ invoice, onClose }: InvoiceDetailModalProps) {
  // Generate a Google Chart QR URL for the UPI link string for instant scanning
  const qrCodeUrl = invoice.upiUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(invoice.upiUrl)}`
    : null;

  const waInvoiceMessage = `Hello ${invoice.customer.name}, your GST Tax Invoice #${invoice.number} for ₹${invoice.total.toFixed(2)} (${invoice.job.title}) has been generated. You can pay instantly using UPI QR or link. Thank you for choosing FlowService!`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-6 text-zinc-900 dark:text-zinc-100">
        {/* Header Bar */}
        <div className="flex justify-between items-start border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              Tax Invoice / Bill of Supply
            </span>
            <h2 className="text-xl font-extrabold tracking-tight">{invoice.number}</h2>
            <p className="text-xs text-zinc-500">Date: {new Date(invoice.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="flex items-center space-x-2">
            <WhatsAppButton
              phone={invoice.customer.phone}
              message={waInvoiceMessage}
              label="Send via WhatsApp"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5"
            />
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-xs font-semibold rounded-lg transition"
            >
              🖨️ Print
            </button>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-700 text-xl font-bold px-2"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Customer & Business Details */}
        <div className="grid grid-cols-2 gap-6 text-xs border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <span className="font-bold text-zinc-500 uppercase tracking-wider text-[10px]">
              Billed To (Customer):
            </span>
            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-1">{invoice.customer.name}</p>
            <p className="text-zinc-600 dark:text-zinc-400">{invoice.customer.address}</p>
            <p className="text-zinc-600 dark:text-zinc-400">Phone: {invoice.customer.phone}</p>
          </div>

          <div className="text-right">
            <span className="font-bold text-zinc-500 uppercase tracking-wider text-[10px]">
              Service Particulars:
            </span>
            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-1">{invoice.job.title}</p>
            <p className="text-zinc-600 dark:text-zinc-400">SAC Code: {invoice.hsnCode}</p>
            <p className="text-zinc-600 dark:text-zinc-400">Payment Status: <strong>{invoice.status}</strong></p>
          </div>
        </div>

        {/* GST Tax Items Table */}
        <table className="w-full text-left text-xs border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
          <thead className="bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="p-3">Description</th>
              <th className="p-3 text-right">SAC Code</th>
              <th className="p-3 text-right">Base Amount</th>
              <th className="p-3 text-right">CGST (9%)</th>
              <th className="p-3 text-right">SGST (9%)</th>
              <th className="p-3 text-right">Total (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            <tr>
              <td className="p-3 font-semibold">{invoice.job.title}</td>
              <td className="p-3 text-right">{invoice.hsnCode}</td>
              <td className="p-3 text-right">₹{invoice.amount.toFixed(2)}</td>
              <td className="p-3 text-right">₹{invoice.cgst.toFixed(2)}</td>
              <td className="p-3 text-right">₹{invoice.sgst.toFixed(2)}</td>
              <td className="p-3 text-right font-bold">₹{invoice.total.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        {/* Total & UPI QR Payment Rail */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2 bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
          {/* QR Code */}
          <div className="flex items-center space-x-4">
            {qrCodeUrl && (
              <img
                src={qrCodeUrl}
                alt="UPI Payment QR Code"
                className="w-28 h-28 border border-zinc-300 rounded-lg p-1 bg-white"
              />
            )}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Instant UPI Payment QR
              </span>
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Scan with GPay, PhonePe, Paytm, or BHIM
              </p>
              <p className="text-[11px] text-zinc-500">Pay directly to business VPA</p>
            </div>
          </div>

          <div className="text-right space-y-1">
            <span className="text-xs text-zinc-500">Grand Total Payable</span>
            <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">
              ₹{invoice.total.toFixed(2)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
