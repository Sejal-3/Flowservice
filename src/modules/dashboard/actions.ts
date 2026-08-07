'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';

export async function getDashboardStats() {
  try {
    const { organizationId } = await getTenantContext();

    const [
      totalJobs,
      pendingJobs,
      inProgressJobs,
      completedJobs,
      totalCustomers,
      activeTechnicians,
      recentJobs,
    ] = await Promise.all([
      db.job.count({ where: { organizationId } }),
      db.job.count({ where: { organizationId, status: 'PENDING' } }),
      db.job.count({ where: { organizationId, status: 'IN_PROGRESS' } }),
      db.job.count({ where: { organizationId, status: 'COMPLETED' } }),
      db.customer.count({ where: { organizationId } }),
      db.technician.count({ where: { organizationId, status: { in: ['AVAILABLE', 'ON_JOB'] } } }),
      db.job.findMany({
        where: { organizationId },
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
