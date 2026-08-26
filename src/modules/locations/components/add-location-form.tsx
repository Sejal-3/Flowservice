'use client';

import { useState } from 'react';
import { createLocation, updateLocation } from '../actions';
import { Location } from '../types';
import { toast } from 'sonner';

interface AddLocationFormProps {
  locationToEdit?: Location | null;
  onClose?: () => void;
}

export function AddLocationForm({ locationToEdit, onClose }: AddLocationFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!locationToEdit;
  const modalOpen = isEditing || isOpen;

  function handleClose() {
    setError('');
    setIsOpen(false);
    if (onClose) onClose();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const result = isEditing
      ? await updateLocation(locationToEdit.id, formData)
      : await createLocation(formData);

    setLoading(false);

    if (result.success) {
      toast.success(
        isEditing
          ? 'Location updated successfully!'
          : 'Service area created successfully!'
      );
      handleClose();
    } else {
      setError(result.error || 'Failed to save location');
      toast.error(result.error || 'Failed to save location');
    }
  }

  return (
    <div>
      {!isEditing && (
        <button
          onClick={() => {
            setError('');
            setIsOpen(true);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow transition duration-150"
        >
          + Add Service Area / Pincode
        </button>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {isEditing ? 'Edit Service Location' : 'Register Service Area'}
              </h2>
              <button
                onClick={handleClose}
                className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-100 dark:bg-red-950/50 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-lg">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  City Name *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  defaultValue={locationToEdit?.city || ''}
                  placeholder="e.g. Delhi NCR, Mumbai, Bengaluru"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Locality / Area Name *
                </label>
                <input
                  type="text"
                  name="area"
                  required
                  defaultValue={locationToEdit?.area || ''}
                  placeholder="e.g. Sector 4 Rohini, Bandra West"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Postal Pincode *
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  defaultValue={locationToEdit?.pincode || ''}
                  placeholder="e.g. 110085 or 400053"
                  className="w-full px-3 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow disabled:opacity-50"
                >
                  {loading ? 'Saving...' : isEditing ? 'Update Location' : 'Save Service Area'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
