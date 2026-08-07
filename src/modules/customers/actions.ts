'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getCustomers() {
  try {
    const { organizationId } = await getTenantContext();

    const customers = await db.customer.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { jobs: true },
        },
      },
    });
    return { success: true, data: customers };
  } catch (error) {
    console.error('Failed to fetch customers:', error);
    return { success: false, error: 'Could not load customers' };
  }
}

export async function getCustomerById(id: string) {
  try {
    const { organizationId } = await getTenantContext();

    const customer = await db.customer.findFirst({
      where: { id, organizationId },
      include: {
        jobs: {
          orderBy: { createdAt: 'desc' },
          include: { technician: true },
        },
        invoices: {
          orderBy: { createdAt: 'desc' },
        },
        reminders: {
          orderBy: { dueDate: 'asc' },
        },
      },
    });

    if (!customer) {
      return { success: false, error: 'Customer not found' };
    }

    return { success: true, data: customer };
  } catch (error) {
    console.error('Failed to fetch customer detail:', error);
    return { success: false, error: 'Could not load customer account' };
  }
}

export async function createCustomer(formData: FormData) {
  const { organizationId } = await getTenantContext();

  const name = formData.get('name') as string;
  const phone = formData.get('phone') as string;
  const email = formData.get('email') as string;
  const address = formData.get('address') as string;
  const serviceType = formData.get('serviceType') as string;
  const notes = formData.get('notes') as string;

  if (!name || !phone || !address || !serviceType) {
    return { success: false, error: 'Please fill in all required fields' };
  }

  try {
    const newCustomer = await db.customer.create({
      data: {
        name,
        phone,
        email: email || null,
        address,
        serviceType,
        notes: notes || null,
        organizationId,
      },
    });

    revalidatePath('/customers');
    revalidatePath('/dashboard');
    return { success: true, data: newCustomer };
  } catch (error) {
    console.error('Failed to create customer:', error);
    return { success: false, error: 'Failed to create customer' };
  }
}
