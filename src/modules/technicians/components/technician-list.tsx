'use client';

import { useState } from 'react';
import { Technician } from '../types';
import { Location } from '@/modules/locations/types';
import { toggleTechnicianActive } from '../actions';
import { AddTechnicianForm } from './add-technician-form';
import { CoverageModal } from './coverage-modal';
import { toast } from 'sonner';

interface TechnicianListProps {
  technicians: Technician[];
  allLocations?: Location[];
}

export function TechnicianList({ technicians, allLocations = [] }: TechnicianListProps) {
  const [editingTech, setEditingTech] = useState<Technician | null>(null);
  const [coverageTech, setCoverageTech] = useState<Technician | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleToggleActive(id: string, currentActive: boolean) {
    setLoadingId(id);
    const result = await toggleTechnicianActive(id);
    setLoadingId(null);

    if (result.success) {
      toast.success(
        currentActive ? 'Technician deactivated' : 'Technician reactivated'
      );
    } else {
      toast.error(result.error || 'Failed to update technician status');
    }
  }

  if (technicians.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <p className="text-sm text-zinc-500">No technicians registered yet. Onboard your first field worker above!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {editingTech && (
        <AddTechnicianForm
          technicianToEdit={editingTech}
          onClose={() => setEditingTech(null)}
        />
      )}

      {coverageTech && (
        <CoverageModal
          technicianId={coverageTech.id}
          technicianName={coverageTech.name}
          assignedLocationIds={coverageTech.locations?.map((l) => l.location.id) || []}
          allLocations={allLocations}
          onClose={() => setCoverageTech(null)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {technicians.map((t) => {
          const assignedAreas = t.locations?.map((l) => l.location.area) || [];

          return (
            <div
              key={t.id}
              className={`bg-white dark:bg-zinc-900 border ${
                t.active ? 'border-zinc-200 dark:border-zinc-800' : 'border-zinc-300 dark:border-zinc-700 opacity-60'
              } rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-sm ${
                        t.active
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{t.name}</h3>
                        {!t.active && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                            INACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500">{t.phone}</p>
                      {t.user?.email && <p className="text-[11px] text-zinc-400">{t.user.email}</p>}
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      !t.active
                        ? 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        : t.status === 'AVAILABLE'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                    }`}
                  >
                    {t.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Assigned Locations Badge Feed */}
                <div className="bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Covered Areas</span>
                    <button
                      onClick={() => setCoverageTech(t)}
                      className="text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      📍 Manage Areas ({assignedAreas.length})
                    </button>
                  </div>
                  {assignedAreas.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 italic">No service areas assigned</p>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {assignedAreas.slice(0, 3).map((area, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        >
                          {area}
                        </span>
                      ))}
                      {assignedAreas.length > 3 && (
                        <span className="text-[10px] text-zinc-500 self-center font-bold">
                          +{assignedAreas.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                <button
                  onClick={() => setEditingTech(t)}
                  className="px-2.5 py-1 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  ✏️ Edit Profile
                </button>

                <button
                  onClick={() => handleToggleActive(t.id, t.active)}
                  disabled={loadingId === t.id}
                  className={`px-2.5 py-1 font-semibold rounded text-[11px] transition ${
                    t.active
                      ? 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {t.active ? 'Deactivate' : 'Reactivate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
