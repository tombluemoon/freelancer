import { cookies } from 'next/headers';
import { DEMO_ACCOUNT_IDS, type UserRole } from '@freelancer/shared';

export interface DemoSession {
  userId: string | null;
  role: UserRole | null;
  authToken: string | null;
}

export async function getDemoSession(): Promise<DemoSession> {
  const cookieStore = await cookies();
  const userId = cookieStore.get('auth-user-id')?.value ?? cookieStore.get('demo-user-id')?.value ?? null;
  const role =
    ((cookieStore.get('auth-role')?.value ?? cookieStore.get('demo-role')?.value) as UserRole | undefined) ?? null;
  const authToken = cookieStore.get('auth-token')?.value ?? null;
  return { userId, role, authToken };
}

export function getDefaultDemoAccountId(role: UserRole) {
  if (role === 'admin') {
    return DEMO_ACCOUNT_IDS.admin;
  }
  if (role === 'hirer') {
    return DEMO_ACCOUNT_IDS.hirer;
  }
  return DEMO_ACCOUNT_IDS.seeker;
}
