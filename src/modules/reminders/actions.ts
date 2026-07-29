'use server';

import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function getReminders() {
  try {
    const reminders = await db.reminder.findMany({
      orderBy: { dueDate: 'asc' },
      include: {
        customer: true,
      },
    });
    return { success: true, data: reminders };
  } catch (error) {
    console.error('Failed to load reminders:', error);
    return { success: false, error: 'Could not load service reminders' };
  }
}

export async function createReminder(formData: FormData) {
  const customerId = formData.get('customerId') as string;
  const serviceType = formData.get('serviceType') as string;
  const dueDateStr = formData.get('dueDate') as string;
  const notes = formData.get('notes') as string;

  if (!customerId || !serviceType || !dueDateStr) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    const reminder = await db.reminder.create({
      data: {
        customerId,
        serviceType,
        dueDate: new Date(dueDateStr),
        notes: notes || null,
        status: 'DUE',
      },
    });

    revalidatePath('/reminders');
    return { success: true, data: reminder };
  } catch (error) {
    console.error('Failed to create reminder:', error);
    return { success: false, error: 'Failed to create service reminder' };
  }
}

export async function convertReminderToJob(reminderId: string) {
  try {
    const reminder = await db.reminder.findUnique({
      where: { id: reminderId },
      include: { customer: true },
    });

    if (!reminder) {
      return { success: false, error: 'Reminder not found' };
    }

    // 1. Create a service ticket for this customer
    const newJob = await db.job.create({
      data: {
        customerId: reminder.customerId,
        title: `Recurring Service: ${reminder.serviceType}`,
        description: `Routine maintenance reminder scheduled. Notes: ${reminder.notes || 'N/A'}`,
        serviceType: reminder.serviceType,
        priority: 'MEDIUM',
        status: 'PENDING',
        scheduledAt: new Date(),
      },
    });

    // 2. Mark reminder as SCHEDULED
    await db.reminder.update({
      where: { id: reminderId },
      data: { status: 'SCHEDULED' },
    });

    revalidatePath('/reminders');
    revalidatePath('/jobs');
    revalidatePath('/dashboard');
    return { success: true, data: newJob };
  } catch (error) {
    console.error('Failed to convert reminder to job:', error);
    return { success: false, error: 'Could not schedule service ticket' };
  }
}
