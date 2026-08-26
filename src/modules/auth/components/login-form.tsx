'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginUser } from '../actions';
import { toast } from 'sonner';
import Link from 'next/link';

interface LoginFormProps {
  role: 'ADMIN' | 'TECHNICIAN';
}

export function LoginForm({ role }: LoginFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await loginUser(formData, role);

    setLoading(false);

    if (result.success) {
      toast.success(`Successfully logged in as ${role === 'ADMIN' ? 'Admin' : 'Technician'}`);
      if (role === 'ADMIN') {
        router.push('/dashboard');
      } else {
        router.push('/tech');
      }
    } else {
      toast.error(result.error || 'Login failed');
    }
  }

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-blue-600 rounded-xl mx-auto flex items-center justify-center font-bold text-white text-xl shadow-md">
          {role === 'ADMIN' ? '🏢' : '🛠️'}
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
          {role === 'ADMIN' ? 'Office Admin Portal' : 'Field Technician Portal'}
        </h1>
        <p className="text-xs text-zinc-500">
          Enter your credentials to access your FlowService account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            required
            placeholder={role === 'ADMIN' ? 'admin@apexwater.com' : 'alex@apexwater.com'}
            className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            Password *
          </label>
          <input
            type="password"
            name="password"
            required
            defaultValue="password123"
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition disabled:opacity-50 text-sm"
        >
          {loading ? 'Authenticating...' : `Sign In to ${role === 'ADMIN' ? 'Admin' : 'Technician'} Dashboard`}
        </button>
      </form>

      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
        {role === 'ADMIN' ? (
          <p>
            Field worker?{' '}
            <Link href="/login/technician" className="text-blue-600 font-bold hover:underline">
              Switch to Technician Login &rarr;
            </Link>
          </p>
        ) : (
          <p>
            Office manager?{' '}
            <Link href="/login/admin" className="text-blue-600 font-bold hover:underline">
              Switch to Admin Login &rarr;
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
