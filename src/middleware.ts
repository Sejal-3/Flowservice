import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TECHNICIAN';
  organizationId: string;
  organizationName: string;
}

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('fsm_session')?.value;

  let session: UserSession | null = null;

  if (token) {
    try {
      const serializedSession = Buffer.from(token, 'base64').toString('utf-8');
      session = JSON.parse(serializedSession);
    } catch (e) {
      session = null;
    }
  }

  const isAuthPage = path.startsWith('/login');
  const isAdminRoute =
    path.startsWith('/dashboard') ||
    path.startsWith('/customers') ||
    path.startsWith('/jobs') ||
    path.startsWith('/invoices') ||
    path.startsWith('/reports') ||
    path.startsWith('/reminders') ||
    path.startsWith('/technicians') ||
    path.startsWith('/calendar');

  const isTechnicianRoute = path.startsWith('/tech');

  // 1. Unauthenticated users trying to access protected pages -> Redirect to Login
  if (!session && (isAdminRoute || isTechnicianRoute)) {
    return NextResponse.redirect(new URL('/login/admin', request.url));
  }

  // 2. Technicians trying to access Admin pages -> Block and Redirect to /tech
  if (session && session.role === 'TECHNICIAN' && isAdminRoute) {
    return NextResponse.redirect(new URL('/tech', request.url));
  }

  // 3. Admins visiting /tech -> Redirect to /dashboard
  if (session && session.role === 'ADMIN' && isTechnicianRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 4. Authenticated users visiting login pages -> Redirect to appropriate dashboard
  if (session && isAuthPage) {
    if (session.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    } else {
      return NextResponse.redirect(new URL('/tech', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/customers/:path*',
    '/jobs/:path*',
    '/invoices/:path*',
    '/reports/:path*',
    '/reminders/:path*',
    '/technicians/:path*',
    '/calendar/:path*',
    '/tech/:path*',
    '/login/:path*',
  ],
};
