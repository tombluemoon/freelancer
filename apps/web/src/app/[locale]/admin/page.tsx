import Link from 'next/link';
import type { Locale } from '@freelancer/shared';
import { localizePath } from '../../../lib/api';

export default async function AdminPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  return (
    <div className="grid gap-6">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Admin</p>
        <h1 className="mt-3 text-4xl font-semibold">Marketplace operations</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--muted)]">
          Review listings, users, reports, and thread safety from one internal control surface.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ['Users', '/admin/users'],
          ['Listings', '/admin/listings'],
          ['Reports', '/admin/reports'],
          ['Threads', '/admin/threads'],
        ].map(([label, path]) => (
          <Link key={path} href={localizePath(locale, path)} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-5 text-lg font-semibold">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
