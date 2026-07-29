'use server';

import { db } from '@/lib/db';

export async function getScheduledJobs() {
  try {
    const jobs = await db.job.findMany({
      orderBy: { scheduledAt: 'asc' },
      include: {
        customer: true,
        technician: true,
      },
    });

    return { success: true, data: jobs };
  } catch (error) {
    console.error('Failed to load scheduled jobs:', error);
    return { success: false, error: 'Could not load calendar schedule' };
  }
}
