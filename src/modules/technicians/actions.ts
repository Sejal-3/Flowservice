'use server';

import { db } from '@/lib/db';

export async function getTechnicians() {
  try {
    const technicians = await db.technician.findMany({
      orderBy: { name: 'asc' },
    });
    return { success: true, data: technicians };
  } catch (error) {
    console.error('Failed to fetch technicians:', error);
    return { success: false, error: 'Could not load technicians' };
  }
}
