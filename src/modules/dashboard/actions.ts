'use server';

import { db } from '@/lib/db';

export async function getDashboardStats() {
  try {
    const [
      totalJobs,
      pendingJobs,
      inProgressJobs,
      completedJobs,
      totalCustomers,
      activeTechnicians,
      recentJobs,
    ] = await Promise.all([
      db.job.count(),
      db.job.count({ where: { status: 'PENDING' } }),
      db.job.count({ where: { status: 'IN_PROGRESS' } }),
      db.job.count({ where: { status: 'COMPLETED' } }),
      db.customer.count(),
      db.technician.count({ where: { status: { in: ['AVAILABLE', 'ON_JOB'] } } }),
      db.job.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: true,
          technician: true,
        },
      }),
    ]);

    return {
      success: true,
      data: {
        stats: {
          totalJobs,
          pendingJobs,
          inProgressJobs,
          completedJobs,
          totalCustomers,
          activeTechnicians,
        },
        recentJobs,
      },
    };
  } catch (error) {
    console.error('Failed to load dashboard stats:', error);
    return { success: false, error: 'Could not load dashboard metrics' };
  }
}
