'use client';

import { useState } from 'react';
import { updateJobStatus, assignTechnician } from '../actions';
import { Customer } from '@/modules/customers/types';
import { Technician } from '@/modules/technicians/types';
import { JobStatus, JobPriority } from '@prisma/client';
import { WhatsAppButton } from '@/components/whatsapp-button';

export interface JobWithRelations {
  id: string;
  title: string;
  description: string;
  serviceType: string;
  priority: JobPriority;
  status: JobStatus;
  scheduledAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  customer: Customer;
  technician: Technician | null;
}

interface JobListProps {
  jobs: JobWithRelations[];
  technicians: Technician[];
}

export function JobList({ jobs, technicians }: JobListProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleStatusChange(jobId: string, status: JobStatus) {
    setLoadingId(jobId);
    await updateJobStatus(jobId, status);
    setLoadingId(null);
  }

  async function handleAssign(jobId: string, technicianId: string) {
    if (!technicianId) return;
    setLoadingId(jobId);
    await assignTechnician(jobId, technicianId);
    setLoadingId(null);
  }

  function getStatusBadge(status: JobStatus) {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300';
      case 'ASSIGNED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-300';
      case 'IN_PROGRESS':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-300';
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300';
      case 'CANCELLED':
        return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-300';
    }
  }

  function getPriorityBadge(priority: JobPriority) {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-500 text-white font-bold';
      case 'HIGH':
        return 'bg-orange-500 text-white font-semibold';
      case 'MEDIUM':
        return 'bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200';
      case 'LOW':
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400';
    }
  }

  if (jobs.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
        <p className="text-zinc-500 text-sm">No service requests found. Log your first ticket above!</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-semibold uppercase text-[11px] tracking-wider border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-3">Service Ticket</th>
              <th className="px-6 py-3">Customer & Location</th>
              <th className="px-6 py-3">Assigned Technician</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {jobs.map((job) => {
              const waMessage = `Hello ${job.customer.name}, update regarding your service request "${job.title}". Current Status: ${job.status.replace('_', ' ')}. Technician: ${job.technician ? job.technician.name : 'Dispatching soon'}. Thank you for choosing FlowService!`;

              return (
                <tr key={job.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{job.title}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase ${getPriorityBadge(job.priority)}`}>
                        {job.priority}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                      {job.description}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {job.customer.name}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {job.customer.phone} • {job.customer.address}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {job.technician ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                          {job.technician.name.charAt(0)}
                        </div>
                        <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          {job.technician.name}
                        </span>
                      </div>
                    ) : (
                      <select
                        onChange={(e) => handleAssign(job.id, e.target.value)}
                        defaultValue=""
                        disabled={loadingId === job.id}
                        className="px-2 py-1 text-xs border border-zinc-300 dark:border-zinc-700 rounded bg-amber-50 dark:bg-amber-950 text-amber-900 dark:text-amber-200 focus:outline-hidden"
                      >
                        <option value="" disabled>
                          + Assign Tech
                        </option>
                        {technicians.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadge(
                        job.status
                      )}`}
                    >
                      {job.status.replace('_', ' ')}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right space-x-2">
                    <WhatsAppButton phone={job.customer.phone} message={waMessage} label="WhatsApp" />

                    {job.status === 'PENDING' && (
                      <button
                        onClick={() => handleStatusChange(job.id, 'IN_PROGRESS')}
                        disabled={loadingId === job.id}
                        className="px-2.5 py-1 text-xs font-semibold bg-purple-600 text-white rounded hover:bg-purple-700 transition"
                      >
                        Start Work
                      </button>
                    )}

                    {(job.status === 'ASSIGNED' || job.status === 'IN_PROGRESS') && (
                      <button
                        onClick={() => handleStatusChange(job.id, 'COMPLETED')}
                        disabled={loadingId === job.id}
                        className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 transition shadow-xs"
                      >
                        ✓ Mark Complete
                      </button>
                    )}

                    {job.status === 'COMPLETED' && (
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        Completed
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
  );
}
