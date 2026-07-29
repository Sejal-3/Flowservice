'use client';

import { useState } from 'react';
import { JobWithRelations } from '@/modules/jobs/components/job-list';
import Link from 'next/link';

interface ScheduleCalendarProps {
  jobs: JobWithRelations[];
}

export function ScheduleCalendar({ jobs }: ScheduleCalendarProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const filteredJobs = jobs.filter((job) => {
    if (selectedStatus === 'ALL') return true;
    return job.status === selectedStatus;
  });

  // Group jobs by date string (YYYY-MM-DD)
  const groupedJobs: Record<string, JobWithRelations[]> = {};

  filteredJobs.forEach((job) => {
    const dateKey = job.scheduledAt
      ? new Date(job.scheduledAt).toISOString().split('T')[0]
      : 'Unscheduled';
    if (!groupedJobs[dateKey]) {
      groupedJobs[dateKey] = [];
    }
    groupedJobs[dateKey].push(job);
  });

  const sortedDates = Object.keys(groupedJobs).sort();

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Filter Status:
          </span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 text-xs border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
          >
            <option value="ALL">All Statuses ({jobs.length})</option>
            <option value="PENDING">Pending</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        <div className="text-xs text-zinc-500 font-medium">
          Showing {filteredJobs.length} appointments across {sortedDates.length} date groups
        </div>
      </div>

      {/* Date Groups List */}
      {sortedDates.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <p className="text-sm text-zinc-500">No scheduled appointments match the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((dateStr) => {
            const dateObj = dateStr === 'Unscheduled' ? null : new Date(dateStr);
            const formattedDate = dateObj
              ? dateObj.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Unscheduled Tickets';

            const dayJobs = groupedJobs[dateStr];

            return (
              <div
                key={dateStr}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                      {formattedDate}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {dayJobs.length} {dayJobs.length === 1 ? 'Job' : 'Jobs'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dayJobs.map((job) => (
                    <div
                      key={job.id}
                      className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 bg-zinc-50/50 dark:bg-zinc-800/20 hover:border-blue-300 transition space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                          {job.title}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 uppercase">
                          {job.priority}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        <strong className="text-zinc-800 dark:text-zinc-200">{job.customer.name}</strong> •{' '}
                        {job.customer.address}
                      </p>

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-200/50 dark:border-zinc-700/50">
                        <div className="flex items-center space-x-1.5 text-zinc-500">
                          <span>🛠️</span>
                          <span>{job.technician ? job.technician.name : 'Unassigned'}</span>
                        </div>

                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                            job.status === 'COMPLETED'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : job.status === 'IN_PROGRESS'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {job.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
