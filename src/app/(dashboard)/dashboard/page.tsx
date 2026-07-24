import Link from 'next/link';
import { getDashboardStats } from '@/modules/dashboard/actions';
import { StatCard } from '@/modules/dashboard/components/stat-card';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const result = await getDashboardStats();
  const { stats, recentJobs } = result.data || {
    stats: {
      totalJobs: 0,
      pendingJobs: 0,
      inProgressJobs: 0,
      completedJobs: 0,
      totalCustomers: 0,
      activeTechnicians: 0,
    },
    recentJobs: [],
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Field Operations Dashboard
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time overview of service requests, worker status, and job completions
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/customers"
            className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-lg transition"
          >
            + Add Customer
          </Link>
          <Link
            href="/jobs"
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition"
          >
            + New Service Ticket
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Service Requests"
          value={stats.totalJobs}
          icon="📋"
          description="All jobs created to date"
        />
        <StatCard
          title="Pending Dispatch"
          value={stats.pendingJobs}
          icon="⏳"
          description="Waiting for assignment/start"
          badgeColor="bg-amber-100 text-amber-800"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressJobs}
          icon="⚡"
          description="Field technicians on site"
          badgeColor="bg-purple-100 text-purple-800"
        />
        <StatCard
          title="Completed Jobs"
          value={stats.completedJobs}
          icon="✅"
          description="Successfully fulfilled jobs"
          badgeColor="bg-emerald-100 text-emerald-800"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Service Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Recent Service Requests
            </h2>
            <Link
              href="/jobs"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View All Jobs &rarr;
            </Link>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
            {recentJobs.length === 0 ? (
              <div className="p-6 text-center text-zinc-500 text-sm">No service tickets recorded yet.</div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {recentJobs.map((job) => (
                  <div key={job.id} className="p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                          {job.title}
                        </span>
                        <span className="text-xs text-zinc-500">• {job.customer.name}</span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {job.serviceType} — {job.customer.address}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="text-xs font-medium px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        {job.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Business Summary Sidebar Card */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            System Overview
          </h2>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-500 font-medium">Total Clients</span>
              <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                {stats.totalCustomers}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-xs text-zinc-500 font-medium">Active Technicians</span>
              <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                {stats.activeTechnicians}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500 font-medium">Target Verticals</span>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                RO, AC, Repair, Maintenance
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
