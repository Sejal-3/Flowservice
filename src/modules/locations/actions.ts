'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { locationSchema } from '@/lib/validation';
import { revalidatePath } from 'next/cache';

export async function getLocations() {
  try {
    const { organizationId } = await getTenantContext();

    const locations = await db.location.findMany({
      where: { organizationId },
      orderBy: [{ city: 'asc' }, { area: 'asc' }],
      include: {
        _count: {
          select: {
            customers: true,
            technicians: true,
          },
        },
      },
    });

    return { success: true, data: locations };
  } catch (error) {
    console.error('Failed to fetch locations:', error);
    return { success: false, error: 'Could not load locations' };
  }
}

export async function createLocation(formData: FormData) {
  const { organizationId } = await getTenantContext();

  const city = formData.get('city') as string;
  const area = formData.get('area') as string;
  const pincode = formData.get('pincode') as string;

  const validation = locationSchema.safeParse({ city, area, pincode });
  if (!validation.success) {
    const firstError = validation.error.issues[0]?.message || 'Invalid location data';
    return { success: false, error: firstError };
  }

  try {
    const location = await db.location.create({
      data: {
        city: city.trim(),
        area: area.trim(),
        pincode: pincode.trim(),
        organizationId,
      },
    });

    revalidatePath('/locations');
    revalidatePath('/technicians');
    revalidatePath('/jobs');
    return { success: true, data: location };
  } catch (error) {
    console.error('Failed to create location:', error);
    return { success: false, error: 'Failed to create location' };
  }
}

export async function updateLocation(id: string, formData: FormData) {
  const { organizationId } = await getTenantContext();

  const city = formData.get('city') as string;
  const area = formData.get('area') as string;
  const pincode = formData.get('pincode') as string;

  const validation = locationSchema.safeParse({ city, area, pincode });
  if (!validation.success) {
    const firstError = validation.error.issues[0]?.message || 'Invalid location data';
    return { success: false, error: firstError };
  }

  try {
    await db.location.updateMany({
      where: { id, organizationId },
      data: {
        city: city.trim(),
        area: area.trim(),
        pincode: pincode.trim(),
      },
    });

    revalidatePath('/locations');
    revalidatePath('/technicians');
    revalidatePath('/jobs');
    return { success: true };
  } catch (error) {
    console.error('Failed to update location:', error);
    return { success: false, error: 'Could not update location' };
  }
}

export async function deleteLocation(id: string) {
  try {
    const { organizationId } = await getTenantContext();

    await db.location.deleteMany({
      where: { id, organizationId },
    });

    revalidatePath('/locations');
    revalidatePath('/technicians');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete location:', error);
    return { success: false, error: 'Cannot delete location with linked records' };
  }
}

export async function updateTechnicianCoverage(technicianId: string, locationIds: string[]) {
  try {
    const { organizationId } = await getTenantContext();

    const tech = await db.technician.findFirst({
      where: { id: technicianId, organizationId },
    });

    if (!tech) {
      return { success: false, error: 'Technician not found' };
    }

    // Delete existing location assignments for technician and re-insert
    await db.$transaction([
      db.technicianLocation.deleteMany({
        where: { technicianId },
      }),
      db.technicianLocation.createMany({
        data: locationIds.map((locationId) => ({
          technicianId,
          locationId,
        })),
      }),
    ]);

    revalidatePath('/technicians');
    revalidatePath('/locations');
    revalidatePath('/jobs');
    return { success: true };
  } catch (error) {
    console.error('Failed to update technician area coverage:', error);
    return { success: false, error: 'Could not save technician area coverage' };
  }
}
