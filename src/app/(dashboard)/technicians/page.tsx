import { getTechnicians } from '@/modules/technicians/actions';
import { AddTechnicianForm } from '@/modules/technicians/components/add-technician-form';

export const dynamic = 'force-dynamic';

export default async function TechniciansPage() {
  const result = await getTechnicians();
  const technicians = result.data || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Field Technician Roster
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track availability and onboard active field service workers
          </p>
        </div>

        <AddTechnicianForm />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {technicians.map((t) => (
          <div
            key={t.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{t.name}</h3>
                  <p className="text-xs text-zinc-500">{t.phone}</p>
                </div>
              </div>

              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  t.status === 'AVAILABLE'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                }`}
              >
                {t.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
