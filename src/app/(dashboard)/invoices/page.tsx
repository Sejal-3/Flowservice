import { getInvoices } from '@/modules/invoices/actions';
import { getJobs } from '@/modules/jobs/actions';
import { InvoiceList } from '@/modules/invoices/components/invoice-list';
import { CreateInvoiceForm } from '@/modules/invoices/components/create-invoice-form';
import { JobWithRelations } from '@/modules/jobs/components/job-list';
import { InvoiceWithRelations } from '@/modules/invoices/types';

export const dynamic = 'force-dynamic';

export default async function InvoicesPage() {
  const [invoicesResult, jobsResult] = await Promise.all([
    getInvoices(),
    getJobs(),
  ]);

  const invoices = (invoicesResult.data || []) as unknown as InvoiceWithRelations[];
  const jobs = (jobsResult.data || []) as unknown as JobWithRelations[];

  // Filter completed jobs for invoicing
  const completedJobs = jobs.filter((j) => j.status === 'COMPLETED');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Invoicing & Revenue Ledger
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Issue billing invoices for completed jobs and track payments
          </p>
        </div>

        <CreateInvoiceForm completedJobs={completedJobs} />
      </div>

      <InvoiceList invoices={invoices} />
    </div>
  );
}
