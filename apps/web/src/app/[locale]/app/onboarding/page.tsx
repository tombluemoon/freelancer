import Link from 'next/link';
import type { Locale } from '@freelancer/shared';
import { localizePath } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function OnboardingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const session = await getDemoSession();

  return (
    <div className="grid gap-6 rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
      <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Onboarding</p>
      <h1 className="text-4xl font-semibold">Continue with your selected role</h1>
      <p className="max-w-3xl text-lg leading-8 text-[var(--muted)]">
        Current demo session: <strong>{session.role ?? 'none'}</strong>. Visit the relevant dashboard to complete a
        seeker profile, create hirer listings, or moderate the marketplace.
      </p>
      <div className="flex flex-wrap gap-4">
        <Link href={localizePath(locale, '/app/seeker/profile')} className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white">
          Seeker profile
        </Link>
        <Link href={localizePath(locale, '/app/hirer/profile')} className="rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold">
          Hirer profile
        </Link>
      </div>
    </div>
  );
}
