import Link from 'next/link';
import { Customer } from '../types';
import { Job, Invoice, Reminder } from '@prisma/client';

export interface CustomerDetailWithRelations extends Customer {
  jobs: (Job & { technician: { name: string } | null })[];
  invoices: Invoice[];
  reminders: Reminder[];
}

interface CustomerDetailProps {
  customer: CustomerDetailWithRelations;
}

export function CustomerDetail({ customer }: CustomerDetailProps) {
  return (
    <div className="space-y-8">
      {/* Header Breadcrumb */}
      <div className="flex items-center space-x-2 text-xs text-zinc-500">
        <Link href="/customers" className="hover:underline text-blue-600 dark:text-blue-400 font-semibold">
          &larr; Back to Directory
        </Link>
        <span>/</span>
        <span className="text-zinc-700 dark:text-zinc-300">{customer.name}</span>
      </div>

      {/* Profile Overview Header Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{customer.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {customer.serviceType}
            </span>
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-400 flex items-center space-x-2">
            <span>📍 {customer.address}</span>
          </p>

          <div className="flex flex-wrap gap-4 text-xs text-zinc-500 pt-1">
            <span>📞 Phone: <strong className="text-zinc-800 dark:text-zinc-200">{customer.phone}</strong></span>
            {customer.email && (
              <span>✉️ Email: <strong className="text-zinc-800 dark:text-zinc-200">{customer.email}</strong></span>
            )}
          </div>
        </div>

        {customer.notes && (
          <div className="bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 max-w-sm w-full text-xs space-y-1">
            <span className="font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider text-[10px]">
              Service Equipment Notes
            </span>
            <p className="text-zinc-600 dark:text-zinc-400">{customer.notes}</p>
          </div>
        )}
      </div>

      {/* 360° Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Service Ticket History (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center justify-between">
            <span>📋 Service Ticket History ({customer.jobs.length})</span>
            <Link href="/jobs" className="text-xs font-semibold text-blue-600 hover:underline">
              + Log New Ticket
            </Link>
          </h2>

          {customer.jobs.length === 0 ? (
            <div className="p-6 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm text-zinc-500">
              No service tickets on record for this customer.
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl divide-y divide-zinc-200 dark:divide-zinc-800 shadow-xs">
              {customer.jobs.map((job) => (
                <div key={job.id} className="p-4 space-y-2 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {job.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        job.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {job.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{job.description}</p>

                  <div className="flex items-center justify-between text-xs text-zinc-500 pt-1">
                    <span>Tech: <strong>{job.technician ? job.technician.name : 'Unassigned'}</strong></span>
                    <span>Date: {new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Invoices & Reminders */}
        <div className="space-y-6">
          {/* Invoices Ledger */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              💳 Billing History ({customer.invoices.length})
            </h2>

            {customer.invoices.length === 0 ? (
              <div className="p-4 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-500">
                No invoices recorded.
              </div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl divide-y divide-zinc-200 dark:divide-zinc-800 shadow-xs">
                {customer.invoices.map((inv) => (
                  <div key={inv.id} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">{inv.number}</div>
                      <div className="text-zinc-500">${inv.total.toFixed(2)}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance Triggers */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
              ⏰ Recurring Cycles ({customer.reminders.length})
            </h2>

            {customer.reminders.length === 0 ? (
              <div className="p-4 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-500">
                No active maintenance reminders.
              </div>
            ) : (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl divide-y divide-zinc-200 dark:divide-zinc-800 shadow-xs">
                {customer.reminders.map((rem) => (
                  <div key={rem.id} className="p-3 text-xs space-y-1">
                    <div className="font-bold text-zinc-900 dark:text-zinc-100">{rem.serviceType}</div>
                    <div className="text-zinc-500">
                      Due: <strong className="text-blue-600">{new Date(rem.dueDate).toLocaleDateString()}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
