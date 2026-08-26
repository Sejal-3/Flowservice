'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { technicianSchema } from '@/lib/validation';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';

export async function getTechnicians() {
  try {
    const { organizationId } = await getTenantContext();

    const technicians = await db.technician.findMany({
      where: { organizationId },
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
      include: {
        user: {
          select: { email: true },
        },
        locations: {
          include: {
            location: true,
          },
        },
      },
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
  const password = (formData.get('password') as string) || 'password123';

  // Zod Validation
  const validation = technicianSchema.safeParse({ name, phone, email });
  if (!validation.success) {
    const firstError = validation.error.issues[0]?.message || 'Invalid input data';
    return { success: false, error: firstError };
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    // Run creation in a Prisma Transaction
    const technician = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: 'TECHNICIAN',
          organizationId,
        },
      });

      return await tx.technician.create({
        data: {
          userId: user.id,
          name,
          phone,
          status: 'AVAILABLE',
          active: true,
          organizationId,
        },
      });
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

export async function updateTechnician(id: string, formData: FormData) {
  const { organizationId } = await getTenantContext();

  const name = formData.get('name') as string;
  const phone = formData.get('phone') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const validation = technicianSchema.safeParse({ name, phone, email });
  if (!validation.success) {
    const firstError = validation.error.issues[0]?.message || 'Invalid input data';
    return { success: false, error: firstError };
  }

  try {
    const existingTech = await db.technician.findFirst({
      where: { id, organizationId },
    });

    if (!existingTech) {
      return { success: false, error: 'Technician not found' };
    }

    let passwordHash: string | undefined = undefined;
    if (password && password.trim().length > 0) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: existingTech.userId },
        data: {
          name,
          email: email.toLowerCase().trim(),
          ...(passwordHash ? { password: passwordHash } : {}),
        },
      });

      await tx.technician.update({
        where: { id },
        data: {
          name,
          phone,
        },
      });
    });

    revalidatePath('/technicians');
    revalidatePath('/jobs');
    return { success: true };
  } catch (error) {
    console.error('Failed to update technician:', error);
    return { success: false, error: 'Could not update technician details' };
  }
}

export async function toggleTechnicianActive(id: string) {
  try {
    const { organizationId } = await getTenantContext();

    const tech = await db.technician.findFirst({
      where: { id, organizationId },
    });

    if (!tech) {
      return { success: false, error: 'Technician not found' };
    }

    const updated = await db.technician.update({
      where: { id },
      data: {
        active: !tech.active,
        status: !tech.active ? 'AVAILABLE' : 'OFFLINE',
      },
    });

    revalidatePath('/technicians');
    revalidatePath('/jobs');
    return { success: true, data: updated };
  } catch (error) {
    console.error('Failed to toggle technician status:', error);
    return { success: false, error: 'Could not change technician status' };
  }
}
