import { getLocations } from '@/modules/locations/actions';
import { AddLocationForm } from '@/modules/locations/components/add-location-form';
import { LocationList } from '@/modules/locations/components/location-list';
import { LocationWithCounts } from '@/modules/locations/types';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Service Areas & Pincodes — FlowService FSM',
};

export default async function LocationsPage() {
  const result = await getLocations();
  const locations = (result.data || []) as LocationWithCounts[];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Service Locations & Area Coverage
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage city localities and postal pincodes for customer mapping and technician dispatching
          </p>
        </div>

        <AddLocationForm />
      </div>

      <LocationList locations={locations} />
    </div>
  );
}
