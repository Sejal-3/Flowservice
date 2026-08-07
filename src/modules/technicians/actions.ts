'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';

export async function getTechnicians() {
  try {
    const { organizationId } = await getTenantContext();

    const technicians = await db.technician.findMany({
      where: { organizationId },
      orderBy: { name: 'asc' },
    });
    return { success: true, data: technicians };
  } catch (error) {
    console.error('Failed to fetch technicians:', error);
    return { success: false, error: 'Could not load technicians' };
  }
}
