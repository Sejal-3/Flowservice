'use server';

import { db } from '@/lib/db';
import { createSession, destroySession } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';

export async function loginUser(formData: FormData, expectedRole: 'ADMIN' | 'TECHNICIAN') {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  try {
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { organization: true },
    });

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    if (user.role !== expectedRole) {
      return {
        success: false,
        error: `Account is registered as ${user.role}. Please use the ${user.role.toLowerCase()} portal.`,
      };
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return { success: false, error: 'Invalid email or password' };
    }

    await createSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      organizationName: user.organization.name,
    });

    return { success: true, role: user.role };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'An unexpected error occurred during login' };
  }
}

export async function logoutUser() {
  await destroySession();
  redirect('/login/admin');
}
