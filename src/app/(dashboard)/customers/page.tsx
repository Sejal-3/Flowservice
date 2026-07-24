import { getCustomers } from '@/modules/customers/actions';
import { CustomerList } from '@/modules/customers/components/customer-list';
import { AddCustomerForm } from '@/modules/customers/components/add-customer-form';

export const dynamic = 'force-dynamic';

export default async function CustomersPage() {
  const result = await getCustomers();
  const customers = result.data || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Customer Directory
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage your recurring service clients and location details
          </p>
        </div>
        <AddCustomerForm />
      </div>

      <CustomerList customers={customers} />
    </div>
  );
}
