import { getReminders } from '@/modules/reminders/actions';
import { getCustomers } from '@/modules/customers/actions';
import { ReminderList, ReminderWithCustomer } from '@/modules/reminders/components/reminder-list';

export const dynamic = 'force-dynamic';

export default async function RemindersPage() {
  const [remindersResult, customersResult] = await Promise.all([
    getReminders(),
    getCustomers(),
  ]);

  const reminders = (remindersResult.data || []) as unknown as ReminderWithCustomer[];
  const customers = customersResult.data || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Recurring Service Maintenance Reminders
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Proactively track filter replacements, annual AC checks, and convert triggers to active tickets
          </p>
        </div>
      </div>

      <ReminderList reminders={reminders} customers={customers} />
    </div>
  );
}
