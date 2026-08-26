import { cookies } from 'next/headers';
import { db } from './db';
import bcrypt from 'bcryptjs';

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TECHNICIAN';
  organizationId: string;
  organizationName: string;
}

export interface TenantContext {
  userId: string;
  organizationId: string;
  userRole: 'ADMIN' | 'TECHNICIAN';
  organizationName: string;
  userEmail: string;
  userName: string;
}

const SESSION_COOKIE_NAME = 'fsm_session';

export async function createSession(sessionData: UserSession) {
  const cookieStore = await cookies();
  const serializedSession = JSON.stringify(sessionData);
  
  // Encrypt / encode session object to Base64
  const token = Buffer.from(serializedSession).toString('base64');

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSession(): Promise<UserSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) return null;

    const serializedSession = Buffer.from(token, 'base64').toString('utf-8');
    const session: UserSession = JSON.parse(serializedSession);
    return session;
  } catch (error) {
    return null;
  }
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getTenantContext(): Promise<TenantContext> {
  const session = await getSession();

  if (!session) {
    // Fallback to default organization if no active session during seed/setup, or throw error
    const defaultOrg = await db.organization.findFirst({
      orderBy: { createdAt: 'asc' },
    });

    if (!defaultOrg) {
      throw new Error('No active organization found.');
    }

    return {
      userId: 'system',
      organizationId: defaultOrg.id,
      userRole: 'ADMIN',
      organizationName: defaultOrg.name,
      userEmail: 'admin@fsm.com',
      userName: 'System Admin',
    };
  }

  return {
    userId: session.userId,
    organizationId: session.organizationId,
    userRole: session.role,
    organizationName: session.organizationName,
    userEmail: session.email,
    userName: session.name,
  };
}
