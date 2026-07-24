interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  description: string;
  badgeColor?: string;
}

export function StatCard({ title, value, icon, description, badgeColor = 'bg-blue-50 text-blue-700' }: StatCardProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-base ${badgeColor}`}>
          {icon}
        </span>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          {value}
        </span>
      </div>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
    </div>
  );
}
