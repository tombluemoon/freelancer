'use client';

import { useRouter } from 'next/navigation';
import { DEMO_ACCOUNT_IDS, type Locale, type UserRole } from '@freelancer/shared';
import { localizePath } from '../lib/api';

const roleCopy: Array<{ role: UserRole; label: string; description: string }> = [
  {
    role: 'seeker',
    label: 'Sign in as seeker',
    description: 'Browse jobs, apply, and reply in the inbox.',
  },
  {
    role: 'hirer',
    label: 'Sign in as hirer',
    description: 'Create listings, review applicants, and message seekers.',
  },
  {
    role: 'admin',
    label: 'Sign in as admin',
    description: 'Review reports and moderate listings, users, and threads.',
  },
];

export function DemoAuthPanel({ locale }: { locale: Locale }) {
  const router = useRouter();

  function selectRole(role: UserRole) {
    const userId =
      role === 'admin' ? DEMO_ACCOUNT_IDS.admin : role === 'hirer' ? DEMO_ACCOUNT_IDS.hirer : DEMO_ACCOUNT_IDS.seeker;
    document.cookie = `demo-user-id=${userId}; path=/`;
    document.cookie = `demo-role=${role}; path=/`;
    router.push(localizePath(locale, role === 'admin' ? '/admin' : '/app/onboarding'));
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {roleCopy.map((item) => (
        <button
          key={item.role}
          type="button"
          onClick={() => selectRole(item.role)}
          className="rounded-[1.75rem] border border-[var(--border)] bg-white/80 p-5 text-left shadow-[0_16px_50px_rgba(0,0,0,0.05)]"
        >
          <h3 className="text-lg font-semibold">{item.label}</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.description}</p>
        </button>
      ))}
    </div>
  );
}
