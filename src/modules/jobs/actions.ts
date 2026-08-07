'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { JobPriority, JobStatus } from '@prisma/client';

export async function getJobs() {
  try {
    const { organizationId } = await getTenantContext();

    const jobs = await db.job.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        technician: true,
      },
    });
    return { success: true, data: jobs };
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    return { success: false, error: 'Could not load service requests' };
  }
}

export async function createJob(formData: FormData) {
  const { organizationId } = await getTenantContext();

  const customerId = formData.get('customerId') as string;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const serviceType = formData.get('serviceType') as string;
  const priority = (formData.get('priority') as JobPriority) || 'MEDIUM';
  const technicianId = (formData.get('technicianId') as string) || null;

  if (!customerId || !title || !description || !serviceType) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    const status: JobStatus = technicianId ? 'ASSIGNED' : 'PENDING';

    const newJob = await db.job.create({
      data: {
        customerId,
        title,
        description,
        serviceType,
        priority,
        status,
        technicianId: technicianId || null,
        scheduledAt: new Date(),
        organizationId,
      },
    });

    if (technicianId) {
      await db.technician.update({
        where: { id: technicianId },
        data: { status: 'ON_JOB' },
      });
    }

    revalidatePath('/jobs');
    revalidatePath('/dashboard');
    return { success: true, data: newJob };
  } catch (error) {
    console.error('Failed to create job:', error);
    return { success: false, error: 'Failed to log service request' };
  }
}

export async function updateJobStatus(jobId: string, status: JobStatus) {
  try {
    const completedAt = status === 'COMPLETED' ? new Date() : null;

    const updatedJob = await db.job.update({
      where: { id: jobId },
      data: {
        status,
        completedAt,
      },
    });

    if (status === 'COMPLETED' && updatedJob.technicianId) {
      await db.technician.update({
        where: { id: updatedJob.technicianId },
        data: { status: 'AVAILABLE' },
      });
    }

    revalidatePath('/jobs');
    revalidatePath('/dashboard');
    return { success: true, data: updatedJob };
  } catch (error) {
    console.error('Failed to update job status:', error);
    return { success: false, error: 'Could not update status' };
  }
}

export async function assignTechnician(jobId: string, technicianId: string) {
  try {
    const updatedJob = await db.job.update({
      where: { id: jobId },
      data: {
        technicianId,
        status: 'ASSIGNED',
      },
    });

    await db.technician.update({
      where: { id: technicianId },
      data: { status: 'ON_JOB' },
    });

    revalidatePath('/jobs');
    revalidatePath('/dashboard');
    return { success: true, data: updatedJob };
  } catch (error) {
    console.error('Failed to assign technician:', error);
    return { success: false, error: 'Could not assign technician' };
  }
}
