import { getJobs } from '@/modules/jobs/actions';
import { getCustomers } from '@/modules/customers/actions';
import { getTechnicians } from '@/modules/technicians/actions';
import { JobList, JobWithRelations } from '@/modules/jobs/components/job-list';
import { CreateJobForm } from '@/modules/jobs/components/create-job-form';

export const dynamic = 'force-dynamic';

export default async function JobsPage() {
  const [jobsResult, customersResult, techniciansResult] = await Promise.all([
    getJobs(),
    getCustomers(),
    getTechnicians(),
  ]);

  const jobs = (jobsResult.data || []) as unknown as JobWithRelations[];
  const customers = customersResult.data || [];
  const technicians = techniciansResult.data || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Service Requests & Work Orders
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Dispatch field technicians, assign requests, and track job completions
          </p>
        </div>

        <CreateJobForm customers={customers} technicians={technicians} />
      </div>

      <JobList jobs={jobs} technicians={technicians} />
    </div>
  );
}
