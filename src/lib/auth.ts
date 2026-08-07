import { db } from './db';

export interface TenantContext {
  organizationId: string;
  userRole: 'ADMIN' | 'TECHNICIAN';
  organizationName: string;
}

export async function getTenantContext(): Promise<TenantContext> {
  // In production with Clerk / NextAuth, this extracts organizationId & role from active session claims.
  // For local development/demo mode, we retrieve the primary active organization.
  const defaultOrg = await db.organization.findFirst({
    orderBy: { createdAt: 'asc' },
  });

  if (!defaultOrg) {
    throw new Error('No active organization found in database.');
  }

  return {
    organizationId: defaultOrg.id,
    userRole: 'ADMIN',
    organizationName: defaultOrg.name,
  };
}
