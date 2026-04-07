import Link from 'next/link';
import type { Locale } from '@freelancer/shared';
import { getListings, localizePath } from '../../../../../lib/api';

export default async function HirerListingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const listings = await getListings();

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Hirer dashboard</p>
          <h1 className="mt-3 text-4xl font-semibold">Manage job listings</h1>
        </div>
        <Link href={localizePath(locale, '/app/hirer/listings/new')} className="rounded-full bg-[var(--accent-strong)] px-5 py-3 text-sm font-semibold text-white">
          New listing
        </Link>
      </div>
      {listings.map((listing) => (
        <div key={listing.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{listing.title}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {listing.category} · {listing.country} · {listing.compensationAmount}
              </p>
            </div>
            <span className="rounded-full bg-[var(--background)] px-3 py-1 text-sm">{listing.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
