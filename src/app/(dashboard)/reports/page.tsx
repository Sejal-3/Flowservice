import { getReportsData } from '@/modules/reports/actions';
import { ReportsView } from '@/modules/reports/components/reports-view';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const result = await getReportsData();

  const data = result.data || {
    financials: { totalRevenue: 0, pendingRevenue: 0, totalInvoicesCount: 0 },
    jobsMetrics: { totalJobs: 0, completedJobs: 0, inProgressJobs: 0, pendingJobs: 0, completionRate: 0 },
    counts: { totalCustomers: 0, totalTechnicians: 0 },
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Reports & Business Analytics
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Executive revenue metrics, job fulfillment statistics, and downloadable CSV exports
          </p>
        </div>
      </div>

      <ReportsView data={data} />
    </div>
  );
}
