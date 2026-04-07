import { demoListings, type Application, type JobListing, type Locale, type Message, type User } from '@freelancer/shared';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3001/api/v1';

async function apiFetch<T>(path: string, init?: RequestInit, userId?: string | null): Promise<T> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(userId ? { 'x-demo-user-id': userId } : {}),
        ...(init?.headers ?? {}),
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (path.startsWith('/listings')) {
      return demoListings as T;
    }
    throw error;
  }
}

export async function getListings(searchParams?: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  Object.entries(searchParams ?? {}).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  const suffix = query.size > 0 ? `?${query.toString()}` : '';
  return apiFetch<JobListing[]>(`/listings${suffix}`);
}

export async function getListing(listingId: string) {
  return apiFetch<JobListing>(`/listings/${listingId}`);
}

export async function getMe(userId: string) {
  return apiFetch<{
    user: User;
    seekerProfile: Record<string, unknown> | null;
    hirerProfile: Record<string, unknown> | null;
  }>('/me', undefined, userId);
}

export async function getApplications(userId: string, received = false) {
  return apiFetch<Application[]>(received ? '/me/received-applications' : '/me/applications', undefined, userId);
}

export async function getThreads(userId: string) {
  return apiFetch<Array<{ id: string; applicationId: string; participantUserIds: string[]; locked: boolean }>>(
    '/threads',
    undefined,
    userId,
  );
}

export async function getMessages(userId: string, threadId: string) {
  return apiFetch<Message[]>(`/threads/${threadId}/messages`, undefined, userId);
}

export async function getAdminUsers(userId: string) {
  return apiFetch<User[]>('/admin/users', undefined, userId);
}

export async function getAdminListings(userId: string) {
  return apiFetch<JobListing[]>('/admin/listings', undefined, userId);
}

export async function getAdminReports(userId: string) {
  return apiFetch<Array<{ id: string; reason: string; targetType: string; targetId: string; status: string }>>(
    '/admin/reports',
    undefined,
    userId,
  );
}

export function localizePath(locale: Locale, path = '') {
  return `/${locale}${path}`;
}
