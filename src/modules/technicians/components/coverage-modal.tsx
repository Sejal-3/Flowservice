'use client';

import { useState } from 'react';
import { Location } from '@/modules/locations/types';
import { updateTechnicianCoverage } from '@/modules/locations/actions';
import { toast } from 'sonner';

interface CoverageModalProps {
  technicianId: string;
  technicianName: string;
  assignedLocationIds: string[];
  allLocations: Location[];
  onClose: () => void;
}

export function CoverageModal({
  technicianId,
  technicianName,
  assignedLocationIds,
  allLocations,
  onClose,
}: CoverageModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(assignedLocationIds);
  const [loading, setLoading] = useState(false);

  function toggleLocation(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  async function handleSave() {
    setLoading(true);
    const result = await updateTechnicianCoverage(technicianId, selectedIds);
    setLoading(false);

    if (result.success) {
      toast.success(`Area coverage updated for ${technicianName}`);
      onClose();
    } else {
      toast.error(result.error || 'Failed to save area coverage');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
              Area Coverage
            </span>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Assign Locations to {technicianName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 text-xl font-bold"
          >
            &times;
          </button>
        </div>

        {allLocations.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">
            No locations created yet. Please create service areas on the Service Locations page first.
          </p>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {allLocations.map((loc) => {
              const isChecked = selectedIds.includes(loc.id);

              return (
                <label
                  key={loc.id}
                  onClick={() => toggleLocation(loc.id)}
                  className={`flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition ${
                    isChecked
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {loc.area} ({loc.city})
                    </span>
                    <span className="text-[10px] text-zinc-400 block font-mono">Pincode: {loc.pincode}</span>
                  </div>

                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {}}
                    className="w-4 h-4 text-blue-600 rounded border-zinc-300"
                  />
                </label>
              );
            })}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Coverage'}
          </button>
        </div>
      </div>
    </div>
  );
}
