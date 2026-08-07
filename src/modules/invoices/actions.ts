'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getInvoices() {
  try {
    const { organizationId } = await getTenantContext();

    const invoices = await db.invoice.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        job: true,
      },
    });
    return { success: true, data: invoices };
  } catch (error) {
    console.error('Failed to fetch invoices:', error);
    return { success: false, error: 'Could not load invoices' };
  }
}

export async function createInvoice(formData: FormData) {
  const { organizationId } = await getTenantContext();

  const jobId = formData.get('jobId') as string;
  const amountStr = formData.get('amount') as string;
  const taxStr = formData.get('tax') as string;

  if (!jobId || !amountStr) {
    return { success: false, error: 'Job and Amount are required' };
  }

  const amount = parseFloat(amountStr);
  const tax = taxStr ? parseFloat(taxStr) : 0;
  const total = amount + tax;

  try {
    const job = await db.job.findFirst({
      where: { id: jobId, organizationId },
      select: { customerId: true, title: true },
    });

    if (!job) {
      return { success: false, error: 'Job not found' };
    }

    const count = await db.invoice.count({ where: { organizationId } });
    const invoiceNumber = `INV-${1000 + count + 1}`;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const invoice = await db.invoice.create({
      data: {
        number: invoiceNumber,
        amount,
        tax,
        total,
        jobId,
        customerId: job.customerId,
        dueDate,
        organizationId,
      },
    });

    revalidatePath('/invoices');
    revalidatePath('/dashboard');
    return { success: true, data: invoice };
  } catch (error) {
    console.error('Failed to create invoice:', error);
    return { success: false, error: 'Failed to issue invoice' };
  }
}

export async function markInvoicePaid(invoiceId: string) {
  try {
    const invoice = await db.invoice.update({
      where: { id: invoiceId },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
    });

    revalidatePath('/invoices');
    revalidatePath('/dashboard');
    return { success: true, data: invoice };
  } catch (error) {
    console.error('Failed to mark invoice as paid:', error);
    return { success: false, error: 'Could not update payment status' };
  }
}
