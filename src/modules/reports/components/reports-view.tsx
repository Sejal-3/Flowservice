'use client';

import { exportCustomersCSV, exportJobsCSV, exportInvoicesCSV } from '../actions';

interface ReportsViewProps {
  data: {
    financials: {
      totalRevenue: number;
      pendingRevenue: number;
      totalInvoicesCount: number;
    };
    jobsMetrics: {
      totalJobs: number;
      completedJobs: number;
      inProgressJobs: number;
      pendingJobs: number;
      completionRate: number;
    };
    counts: {
      totalCustomers: number;
      totalTechnicians: number;
    };
  };
}

export function ReportsView({ data }: ReportsViewProps) {
  function downloadFile(content: string, fileName: string) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleExportCustomers() {
    const csv = await exportCustomersCSV();
    downloadFile(csv, `customers_export_${new Date().toISOString().split('T')[0]}.csv`);
  }

  async function handleExportJobs() {
    const csv = await exportJobsCSV();
    downloadFile(csv, `jobs_export_${new Date().toISOString().split('T')[0]}.csv`);
  }

  async function handleExportInvoices() {
    const csv = await exportInvoicesCSV();
    downloadFile(csv, `invoices_export_${new Date().toISOString().split('T')[0]}.csv`);
  }

  return (
    <div className="space-y-8">
      {/* CSV Export Bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
            Export Business Records
          </h3>
          <p className="text-xs text-zinc-500">Download formatted CSV reports for accounting and auditing</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCustomers}
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-lg transition"
          >
            📥 Export Customers
          </button>
          <button
            onClick={handleExportJobs}
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-lg transition"
          >
            📥 Export Jobs
          </button>
          <button
            onClick={handleExportInvoices}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow transition"
          >
            📥 Export Invoices
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Total Revenue
          </span>
          <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            ${data.financials.totalRevenue.toFixed(2)}
          </div>
          <p className="text-xs text-zinc-400">
            From {data.financials.totalInvoicesCount} total issued invoices
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Job Fulfillment Rate
          </span>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {data.jobsMetrics.completionRate}%
          </div>
          <p className="text-xs text-zinc-400">
            {data.jobsMetrics.completedJobs} of {data.jobsMetrics.totalJobs} service tickets completed
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Pending Receivables
          </span>
          <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">
            ${data.financials.pendingRevenue.toFixed(2)}
          </div>
          <p className="text-xs text-zinc-400">Unsettled customer invoices</p>
        </div>
      </div>

      {/* Operational Breakdown Progress Bars */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-xs space-y-6">
        <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
          Work Order Status Distribution
        </h3>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-emerald-700 dark:text-emerald-400">Completed Jobs ({data.jobsMetrics.completedJobs})</span>
              <span>{data.jobsMetrics.completionRate}%</span>
            </div>
            <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${data.jobsMetrics.completionRate}%` }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-purple-700 dark:text-purple-400">In Progress ({data.jobsMetrics.inProgressJobs})</span>
              <span>
                {data.jobsMetrics.totalJobs
                  ? Math.round((data.jobsMetrics.inProgressJobs / data.jobsMetrics.totalJobs) * 100)
                  : 0}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500"
                style={{
                  width: `${
                    data.jobsMetrics.totalJobs
                      ? (data.jobsMetrics.inProgressJobs / data.jobsMetrics.totalJobs) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-amber-700 dark:text-amber-400">Pending / Unassigned ({data.jobsMetrics.pendingJobs})</span>
              <span>
                {data.jobsMetrics.totalJobs
                  ? Math.round((data.jobsMetrics.pendingJobs / data.jobsMetrics.totalJobs) * 100)
                  : 0}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500"
                style={{
                  width: `${
                    data.jobsMetrics.totalJobs
                      ? (data.jobsMetrics.pendingJobs / data.jobsMetrics.totalJobs) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
