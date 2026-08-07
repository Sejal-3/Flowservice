'use server';

import { db } from '@/lib/db';
import { getTenantContext } from '@/lib/auth';

export async function getReportsData() {
  try {
    const { organizationId } = await getTenantContext();

    const [invoices, jobs, customers, technicians] = await Promise.all([
      db.invoice.findMany({ where: { organizationId } }),
      db.job.findMany({ where: { organizationId } }),
      db.customer.findMany({ where: { organizationId } }),
      db.technician.findMany({ where: { organizationId } }),
    ]);

    const totalRevenue = invoices
      .filter((i) => i.status === 'PAID')
      .reduce((sum, i) => sum + i.total, 0);

    const pendingRevenue = invoices
      .filter((i) => i.status === 'UNPAID')
      .reduce((sum, i) => sum + i.total, 0);

    const completedJobs = jobs.filter((j) => j.status === 'COMPLETED').length;
    const inProgressJobs = jobs.filter((j) => j.status === 'IN_PROGRESS').length;
    const pendingJobs = jobs.filter((j) => j.status === 'PENDING' || j.status === 'ASSIGNED').length;

    return {
      success: true,
      data: {
        financials: {
          totalRevenue,
          pendingRevenue,
          totalInvoicesCount: invoices.length,
        },
        jobsMetrics: {
          totalJobs: jobs.length,
          completedJobs,
          inProgressJobs,
          pendingJobs,
          completionRate: jobs.length ? Math.round((completedJobs / jobs.length) * 100) : 0,
        },
        counts: {
          totalCustomers: customers.length,
          totalTechnicians: technicians.length,
        },
      },
    };
  } catch (error) {
    console.error('Failed to load reports:', error);
    return { success: false, error: 'Could not load reports metrics' };
  }
}

export async function exportCustomersCSV() {
  const { organizationId } = await getTenantContext();
  const customers = await db.customer.findMany({ where: { organizationId } });

  const headers = ['ID', 'Name', 'Phone', 'Email', 'Service Type', 'Address', 'Notes', 'Created At'];
  const rows = customers.map((c) => [
    c.id,
    `"${c.name}"`,
    `"${c.phone}"`,
    `"${c.email || ''}"`,
    `"${c.serviceType}"`,
    `"${c.address.replace(/"/g, '""')}"`,
    `"${(c.notes || '').replace(/"/g, '""')}"`,
    c.createdAt.toISOString(),
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export async function exportJobsCSV() {
  const { organizationId } = await getTenantContext();
  const jobs = await db.job.findMany({
    where: { organizationId },
    include: { customer: true, technician: true },
  });

  const headers = ['Job ID', 'Title', 'Customer', 'Technician', 'Service Type', 'Priority', 'Status', 'Scheduled Date'];
  const rows = jobs.map((j) => [
    j.id,
    `"${j.title}"`,
    `"${j.customer.name}"`,
    `"${j.technician ? j.technician.name : 'Unassigned'}"`,
    `"${j.serviceType}"`,
    j.priority,
    j.status,
    j.scheduledAt ? j.scheduledAt.toISOString() : '',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export async function exportInvoicesCSV() {
  const { organizationId } = await getTenantContext();
  const invoices = await db.invoice.findMany({
    where: { organizationId },
    include: { customer: true },
  });

  const headers = ['Invoice Number', 'Customer', 'SAC Code', 'Base Amount', 'CGST', 'SGST', 'Total Amount (INR)', 'Status', 'Due Date', 'Paid Date'];
  const rows = invoices.map((i) => [
    i.number,
    `"${i.customer.name}"`,
    i.hsnCode,
    i.amount,
    i.cgst,
    i.sgst,
    i.total,
    i.status,
    i.dueDate.toISOString(),
    i.paidAt ? i.paidAt.toISOString() : '',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
