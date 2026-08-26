import { getTechnicians } from '@/modules/technicians/actions';
import { getLocations } from '@/modules/locations/actions';
import { AddTechnicianForm } from '@/modules/technicians/components/add-technician-form';
import { TechnicianList } from '@/modules/technicians/components/technician-list';
import { Technician } from '@/modules/technicians/types';
import { Location } from '@/modules/locations/types';

export const dynamic = 'force-dynamic';

export default async function TechniciansPage() {
  const [techResult, locResult] = await Promise.all([
    getTechnicians(),
    getLocations(),
  ]);

  const technicians = (techResult.data || []) as unknown as Technician[];
  const locations = (locResult.data || []) as unknown as Location[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Field Technician Roster
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage field service workers, edit profiles, and assign service area coverage
          </p>
        </div>

        <AddTechnicianForm />
      </div>

      <TechnicianList technicians={technicians} allLocations={locations} />
    </div>
  );
}
