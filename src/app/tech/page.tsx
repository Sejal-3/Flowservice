import { getTechnicianAssignedJobs } from '@/modules/technicians/actions';
import { logoutUser } from '@/modules/auth/actions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Service Schedule — Technician Portal',
};

export default async function TechnicianDashboardPage() {
  const result = await getTechnicianAssignedJobs();
  const jobs = result.data || [];
  const tech = result.technician;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col">
      {/* Mobile Top Navigation */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
            {tech ? tech.name.charAt(0) : 'T'}
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight">{tech ? tech.name : 'Field Technician'}</h1>
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              ● Active Shift
            </span>
          </div>
        </div>

        <form action={logoutUser}>
          <button
            type="submit"
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-xs font-semibold rounded-lg text-zinc-700 dark:text-zinc-300 transition"
          >
            Sign Out
          </button>
        </form>
      </header>

      {/* Main Jobs Feed */}
      <main className="p-4 flex-1 max-w-lg mx-auto w-full space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            My Assigned Jobs ({jobs.length})
          </h2>
          <span className="text-xs text-zinc-500 font-medium">Today&apos;s Schedule</span>
        </div>

        {jobs.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xs">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/50 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600 text-xl">
              ✓
            </div>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">All caught up!</p>
            <p className="text-xs text-zinc-500 mt-1">No pending service tickets assigned to you right now.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {job.serviceType}
                    </span>
                    <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 leading-snug mt-0.5">
                      {job.title}
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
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

                {/* Customer Info */}
                <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-3 text-xs space-y-1 border border-zinc-100 dark:border-zinc-800">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center justify-between">
                    <span>📍 Location / Address</span>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(job.customer.address)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-bold text-[11px]"
                    >
                      Open Maps &rarr;
                    </a>
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300 font-medium">{job.customer.name}</p>
                  <p className="text-zinc-500">{job.customer.address}</p>
                  <p className="text-zinc-500 pt-1">
                    📞 Customer Phone:{' '}
                    <a href={`tel:${job.customer.phone}`} className="text-blue-600 font-bold hover:underline">
                      {job.customer.phone}
                    </a>
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{job.description}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
