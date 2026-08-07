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
        organization: true,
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
  const hsnCode = (formData.get('hsnCode') as string) || '998719';
  const applyGst = formData.get('applyGst') === 'on';

  if (!jobId || !amountStr) {
    return { success: false, error: 'Job and Amount are required' };
  }

  const baseAmount = parseFloat(amountStr);
  const cgst = applyGst ? baseAmount * 0.09 : 0;
  const sgst = applyGst ? baseAmount * 0.09 : 0;
  const total = baseAmount + cgst + sgst;

  try {
    const job = await db.job.findFirst({
      where: { id: jobId, organizationId },
      select: { customerId: true, title: true },
    });

    if (!job) {
      return { success: false, error: 'Job not found' };
    }

    const org = await db.organization.findUnique({
      where: { id: organizationId },
      select: { name: true, upiId: true },
    });

    const count = await db.invoice.count({ where: { organizationId } });
    const invoiceNumber = `INV-GST-${1000 + count + 1}`;

    const upiVpa = org?.upiId || 'payments@flowservice.upi';
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(org?.name || 'FlowService')}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Payment for ${invoiceNumber}`)}`;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const invoice = await db.invoice.create({
      data: {
        number: invoiceNumber,
        amount: baseAmount,
        hsnCode,
        cgst,
        sgst,
        total,
        upiUrl,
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
