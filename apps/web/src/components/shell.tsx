import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Locale } from '@freelancer/shared';
import { localizePath } from '../lib/api';
import { getDictionary } from '../lib/dictionaries';

interface ShellProps {
  locale: Locale;
  children: ReactNode;
}

export function Shell({ locale, children }: ShellProps) {
  const dictionary = getDictionary(locale);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href={localizePath(locale)} className="text-2xl font-bold tracking-tight text-[var(--accent-strong)]">
          {dictionary.brand}
        </Link>
        <nav className="flex items-center gap-5 text-sm uppercase tracking-[0.18em] text-[var(--muted)]">
          <Link href={localizePath(locale, '/listings')}>{dictionary.publicListings}</Link>
          <Link href={localizePath(locale, '/app/inbox')}>{dictionary.inbox}</Link>
          <Link href={localizePath(locale, '/admin')}>{dictionary.admin}</Link>
          <div className="rounded-full border border-[var(--border)] bg-white/70 px-3 py-1">
            <Link href={localizePath(locale === 'en' ? 'ja' : 'en')}>{locale === 'en' ? 'JA' : 'EN'}</Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-20">{children}</main>
    </div>
  );
}
