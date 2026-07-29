'use client';

import { useState } from 'react';
import { convertReminderToJob, createReminder } from '../actions';
import { Customer } from '@/modules/customers/types';
import { ReminderStatus } from '@prisma/client';

export interface ReminderWithCustomer {
  id: string;
  serviceType: string;
  notes: string | null;
  dueDate: Date;
  status: ReminderStatus;
  customer: Customer;
}

interface ReminderListProps {
  reminders: ReminderWithCustomer[];
  customers: Customer[];
}

export function ReminderList({ reminders, customers }: ReminderListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleConvert(id: string) {
    setLoadingId(id);
    await convertReminderToJob(id);
    setLoadingId(null);
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const result = await createReminder(formData);

    setLoading(false);
    if (result.success) {
      setIsOpen(false);
    } else {
      setError(result.error || 'Failed to add reminder');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="text-sm font-medium text-zinc-500">
          Showing {reminders.length} recurring maintenance triggers
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow transition"
        >
          + Add Service Cycle Reminder
        </button>
      </div>

      {/* Modal Form */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                New Recurring Maintenance Reminder
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-100 border border-red-300 text-red-700 text-xs rounded-md">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Select Customer *
                </label>
                <select
                  name="customerId"
                  required
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.serviceType})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Service Cycle Description *
                </label>
                <input
                  type="text"
                  name="serviceType"
                  required
                  placeholder="e.g. 6-Month Filter Replacement or Quarterly AC Wash"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Service Due Date *
                </label>
                <input
                  type="date"
                  name="dueDate"
                  required
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  name="notes"
                  placeholder="Optional equipment detail or warranty note"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reminders Table */}
      {reminders.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <p className="text-sm text-zinc-500">No active maintenance triggers found. Add your first service cycle above!</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-semibold uppercase text-[11px] tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-6 py-3">Customer & Location</th>
                  <th className="px-6 py-3">Maintenance Cycle</th>
                  <th className="px-6 py-3">Due Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {reminders.map((rem) => {
                  const isOverdue = new Date(rem.dueDate) < new Date() && rem.status === 'DUE';

                  return (
                    <tr key={rem.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-zinc-900 dark:text-zinc-100">
                          {rem.customer.name}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {rem.customer.phone} • {rem.customer.address}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                          {rem.serviceType}
                        </span>
                        {rem.notes && (
                          <p className="text-xs text-zinc-400 truncate max-w-xs">{rem.notes}</p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`font-semibold ${
                            isOverdue
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {new Date(rem.dueDate).toLocaleDateString()}
                          {isOverdue && <span className="ml-1 text-[10px] font-bold uppercase">(Overdue)</span>}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            rem.status === 'SCHEDULED'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                              : isOverdue
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {rem.status === 'SCHEDULED' ? 'Scheduled Ticket' : isOverdue ? 'Action Needed' : 'Due Soon'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {rem.status === 'DUE' ? (
                          <button
                            onClick={() => handleConvert(rem.id)}
                            disabled={loadingId === rem.id}
                            className="px-3 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded shadow-xs transition"
                          >
                            ⚡ Create Ticket
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                            Ticket Created
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
