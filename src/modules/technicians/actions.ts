'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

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

export async function getTechnicianAssignedJobs() {
  try {
    const { userId, organizationId } = await getTenantContext();

    const techProfile = await db.technician.findUnique({
      where: { userId },
    });

    if (!techProfile) {
      return { success: false, error: 'Technician profile not found' };
    }

    const jobs = await db.job.findMany({
      where: {
        organizationId,
        technicianId: techProfile.id,
      },
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    });

    return { success: true, data: jobs, technician: techProfile };
  } catch (error) {
    console.error('Failed to fetch technician jobs:', error);
    return { success: false, error: 'Could not load technician assignments' };
  }
}

export async function createTechnician(formData: FormData) {
  const { organizationId } = await getTenantContext();

  const name = formData.get('name') as string;
  const phone = formData.get('phone') as string;
  const email = formData.get('email') as string;

  if (!name || !phone || !email) {
    return { success: false, error: 'Name, phone, and email are required' };
  }

  try {
    // 1. Create User record for technician
    const user = await db.user.create({
      data: {
        name,
        email,
        role: 'TECHNICIAN',
        organizationId,
      },
    });

    // 2. Create Technician profile linked to user
    const technician = await db.technician.create({
      data: {
        userId: user.id,
        name,
        phone,
        status: 'AVAILABLE',
        organizationId,
      },
    });

    revalidatePath('/technicians');
    revalidatePath('/jobs');
    revalidatePath('/dashboard');
    return { success: true, data: technician };
  } catch (error) {
    console.error('Failed to create technician:', error);
    return { success: false, error: 'Email may already exist or creation failed' };
  }
}
