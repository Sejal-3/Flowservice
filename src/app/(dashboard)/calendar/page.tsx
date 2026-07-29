import { getScheduledJobs } from '@/modules/scheduling/actions';
import { ScheduleCalendar } from '@/modules/scheduling/components/schedule-calendar';
import { JobWithRelations } from '@/modules/jobs/components/job-list';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const result = await getScheduledJobs();
  const jobs = (result.data || []) as unknown as JobWithRelations[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Dispatch & Appointment Calendar
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Organize service appointments, track date-wise workload, and manage route dispatches
          </p>
        </div>
      </div>

      <ScheduleCalendar jobs={jobs} />
    </div>
  );
}
