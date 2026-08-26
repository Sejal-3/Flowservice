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
  
  // Explicitly check routes so '/technicians' is NOT matched by '/tech' prefix!
  const isAdminRoute =
    path === '/dashboard' || path.startsWith('/dashboard/') ||
    path === '/customers' || path.startsWith('/customers/') ||
    path === '/jobs' || path.startsWith('/jobs/') ||
    path === '/invoices' || path.startsWith('/invoices/') ||
    path === '/reports' || path.startsWith('/reports/') ||
    path === '/reminders' || path.startsWith('/reminders/') ||
    path === '/technicians' || path.startsWith('/technicians/') ||
    path === '/locations' || path.startsWith('/locations/') ||
    path === '/calendar' || path.startsWith('/calendar/');

  const isTechnicianRoute = path === '/tech' || path.startsWith('/tech/');

  // 1. Unauthenticated users trying to access protected pages -> Redirect to Admin Login
  if (!session && (isAdminRoute || isTechnicianRoute)) {
    return NextResponse.redirect(new URL('/login/admin', request.url));
  }

  // 2. Technicians trying to access Admin pages -> Redirect to Technician Portal (/tech)
  if (session && session.role === 'TECHNICIAN' && isAdminRoute) {
    return NextResponse.redirect(new URL('/tech', request.url));
  }

  // 3. Admins visiting /tech -> Redirect to Admin Dashboard (/dashboard)
  if (session && session.role === 'ADMIN' && isTechnicianRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // 4. Authenticated users visiting login pages -> Redirect to their respective dashboard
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
    '/',
    '/dashboard',
    '/dashboard/:path*',
    '/customers',
    '/customers/:path*',
    '/jobs',
    '/jobs/:path*',
    '/invoices',
    '/invoices/:path*',
    '/reports',
    '/reports/:path*',
    '/reminders',
    '/reminders/:path*',
    '/technicians',
    '/technicians/:path*',
    '/locations',
    '/locations/:path*',
    '/calendar',
    '/calendar/:path*',
    '/tech',
    '/tech/:path*',
    '/login/:path*',
  ],
};
