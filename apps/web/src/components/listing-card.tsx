import Link from 'next/link';
import type { JobListing, Locale } from '@freelancer/shared';
import { localizePath } from '../lib/api';

export function ListingCard({ listing, locale }: { listing: JobListing; locale: Locale }) {
  return (
    <Link
      href={localizePath(locale, `/listings/${listing.id}`)}
      className="block rounded-[2rem] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.06)] transition hover:-translate-y-1"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="rounded-full bg-[var(--warm)]/25 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
          {listing.category}
        </span>
        <span className="text-sm text-[var(--muted)]">{listing.workMode}</span>
      </div>
      <h3 className="text-2xl font-semibold">{listing.title}</h3>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{listing.description}</p>
      <div className="mt-5 flex flex-wrap gap-3 text-sm text-[var(--accent-strong)]">
        <span>{listing.compensationAmount}</span>
        <span>{listing.country}</span>
        <span>{listing.city}</span>
      </div>
    </Link>
  );
}
