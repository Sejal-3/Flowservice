'use client';

import { useState } from 'react';
import { LocationWithCounts } from '../types';
import { deleteLocation } from '../actions';
import { AddLocationForm } from './add-location-form';
import { toast } from 'sonner';

interface LocationListProps {
  locations: LocationWithCounts[];
}

export function LocationList({ locations }: LocationListProps) {
  const [editingLocation, setEditingLocation] = useState<LocationWithCounts | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this service area?')) return;
    setDeletingId(id);
    const result = await deleteLocation(id);
    setDeletingId(null);

    if (result.success) {
      toast.success('Service area deleted');
    } else {
      toast.error(result.error || 'Failed to delete location');
    }
  }

  if (locations.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <p className="text-sm text-zinc-500">No service areas registered yet. Add your first city/pincode above!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {editingLocation && (
        <AddLocationForm
          locationToEdit={editingLocation}
          onClose={() => setEditingLocation(null)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  📍 {loc.city}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  {loc.pincode}
                </span>
              </div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">{loc.area}</h3>
            </div>

            {/* Counts & Coverage */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
              <div>
                <span className="text-[10px] text-zinc-400 block uppercase">Customers</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">
                  {loc._count?.customers || 0} Registered
                </span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 block uppercase">Tech Coverage</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {loc._count?.technicians || 0} Assigned
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
              <button
                onClick={() => setEditingLocation(loc)}
                className="px-2.5 py-1 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
              >
                ✏️ Edit Area
              </button>

              <button
                onClick={() => handleDelete(loc.id)}
                disabled={deletingId === loc.id}
                className="px-2.5 py-1 text-red-600 hover:text-red-700 hover:underline font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
