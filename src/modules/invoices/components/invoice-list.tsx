'use client';

import { useState } from 'react';
import { markInvoicePaid } from '../actions';
import { InvoiceWithRelations } from '../types';
import { InvoiceDetailModal } from './invoice-detail-modal';

interface InvoiceListProps {
  invoices: InvoiceWithRelations[];
}

export function InvoiceList({ invoices }: InvoiceListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceWithRelations | null>(null);

  async function handleMarkPaid(id: string) {
    setLoadingId(id);
    await markInvoicePaid(id);
    setLoadingId(null);
  }

  const totalCollected = invoices
    .filter((inv) => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.total, 0);

  const totalPending = invoices
    .filter((inv) => inv.status === 'UNPAID')
    .reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div className="space-y-6">
      {/* Revenue Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Total Revenue Collected (₹)
          </span>
          <div className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            ₹{totalCollected.toFixed(2)}
          </div>
          <p className="text-xs text-zinc-400 mt-1">Settled payments to date</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Outstanding Receivables (₹)
          </span>
          <div className="mt-2 text-3xl font-bold text-amber-600 dark:text-amber-400">
            ₹{totalPending.toFixed(2)}
          </div>
          <p className="text-xs text-zinc-400 mt-1">Unpaid GST customer invoices</p>
        </div>
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* Invoice Table */}
      {invoices.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <p className="text-sm text-zinc-500">No invoices issued yet. Generate your first GST invoice above!</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-semibold uppercase text-[11px] tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3">Invoice #</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Service & SAC</th>
                  <th className="px-6 py-3">Total Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                    <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-100">
                      {inv.number}
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {inv.customer.name}
                      </div>
                      <div className="text-xs text-zinc-400">{inv.customer.phone}</div>
                    </td>

                    <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">
                      <div>{inv.job.title}</div>
                      <div className="text-[10px] text-zinc-400">SAC: {inv.hsnCode}</div>
                    </td>

                    <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-100">
                      ₹{inv.total.toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-2.5 py-1 text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded transition"
                      >
                        📄 View Tax Invoice
                      </button>

                      {inv.status === 'UNPAID' && (
                        <button
                          onClick={() => handleMarkPaid(inv.id)}
                          disabled={loadingId === inv.id}
                          className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded shadow-xs transition"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
