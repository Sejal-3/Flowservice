import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { logoutUser } from '@/modules/auth/actions';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  const userName = session?.name || 'Office Admin';
  const userEmail = session?.email || 'admin@apexwater.com';
  const orgName = session?.organizationName || 'Apex Water Purifiers Co.';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col justify-between hidden md:flex shrink-0">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-lg">
              F
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-100 truncate max-w-[140px]">
                {orgName}
              </h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">
                FlowService FSM
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>📊</span>
              <span>Dashboard</span>
            </Link>
            <Link
              href="/customers"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>👥</span>
              <span>Customers</span>
            </Link>
            <Link
              href="/jobs"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>📋</span>
              <span>Service Requests</span>
            </Link>
            <Link
              href="/calendar"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>📅</span>
              <span>Calendar</span>
            </Link>
            <Link
              href="/invoices"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>💳</span>
              <span>Invoices & Payments</span>
            </Link>
            <Link
              href="/reminders"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>⏰</span>
              <span>Service Reminders</span>
            </Link>
            <Link
              href="/reports"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>📈</span>
              <span>Reports & Analytics</span>
            </Link>
            <Link
              href="/technicians"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>🛠️</span>
              <span>Technicians</span>
            </Link>
            <Link
              href="/locations"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              <span>📍</span>
              <span>Service Locations</span>
            </Link>
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
              {userName.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{userName}</p>
              <p className="text-[10px] text-zinc-500 truncate">{userEmail}</p>
            </div>
          </div>

          <form action={logoutUser}>
            <button
              type="submit"
              title="Sign Out"
              className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition text-xs font-semibold"
            >
              🚪
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar for mobile & quick info */}
        <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 flex items-center justify-between md:justify-end">
          <div className="md:hidden flex items-center space-x-2 font-bold text-blue-600">
            <span>FlowService FSM</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">
              Authenticated Session
            </span>
          </div>
        </header>

        <div className="p-6 md:p-8 flex-1">{children}</div>
      </main>
    </div>
  );
}
