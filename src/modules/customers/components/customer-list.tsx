import { Customer } from '../types';
import Link from 'next/link';

interface CustomerListProps {
  customers: (Customer & { _count?: { jobs: number } })[];
}

export function CustomerList({ customers }: CustomerListProps) {
  if (customers.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
        <p className="text-zinc-500 text-sm">No customers found. Add your first customer above!</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-semibold uppercase text-[11px] tracking-wider border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-6 py-3">Customer Name</th>
              <th className="px-6 py-3">Contact</th>
              <th className="px-6 py-3">Service Type</th>
              <th className="px-6 py-3">Address</th>
              <th className="px-6 py-3 text-center">Total Jobs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition">
                <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
                  <Link href={`/customers/${c.id}`} className="text-blue-600 dark:text-blue-400 hover:underline font-bold">
                    {c.name}
                  </Link>
                  {c.notes && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal truncate max-w-xs">
                      {c.notes}
                    </p>
                  )}
                </td>
                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">
                  <div>{c.phone}</div>
                  {c.email && <div className="text-xs text-zinc-400">{c.email}</div>}
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {c.serviceType}
                  </span>
                </td>
                <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300 max-w-xs truncate">
                  {c.address}
                </td>
                <td className="px-6 py-4 text-center font-bold text-zinc-700 dark:text-zinc-300">
                  {c._count?.jobs ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
