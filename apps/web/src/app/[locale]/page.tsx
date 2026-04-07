import Link from 'next/link';
import { getListings, localizePath } from '../../lib/api';
import { getDictionary } from '../../lib/dictionaries';
import { ListingCard } from '../../components/listing-card';
import type { Locale } from '@freelancer/shared';

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const dictionary = getDictionary(locale);
  const listings = await getListings();

  return (
    <div className="grid gap-12">
      <section className="grid gap-8 rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)] p-10 shadow-[0_30px_90px_rgba(0,0,0,0.07)] md:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--accent)]">Web MVP</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-tight">{dictionary.tagline}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[var(--muted)]">{dictionary.homeLead}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={localizePath(locale, '/listings')}
              className="rounded-full bg-[var(--accent-strong)] px-6 py-3 text-sm font-semibold text-white"
            >
              {dictionary.browse}
            </Link>
            <Link
              href={localizePath(locale, '/sign-in')}
              className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold"
            >
              {dictionary.demo}
            </Link>
          </div>
        </div>
        <div className="rounded-[2rem] bg-[linear-gradient(135deg,#003f5c,#006466)] p-8 text-white">
          <p className="text-sm uppercase tracking-[0.24em] text-white/70">MVP scope</p>
          <ul className="mt-6 grid gap-4 text-base leading-7">
            <li>Public search and listing detail pages</li>
            <li>Demo seeker, hirer, and admin sessions</li>
            <li>In-platform applications and inbox messaging</li>
            <li>Admin moderation surfaces</li>
          </ul>
        </div>
      </section>

      <section className="grid gap-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Marketplace</p>
            <h2 className="mt-3 text-3xl font-semibold">Featured freelance opportunities</h2>
          </div>
          <Link href={localizePath(locale, '/listings')} className="text-sm font-semibold text-[var(--accent-strong)]">
            See all listings
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {listings.slice(0, 2).map((listing) => (
            <ListingCard key={listing.id} listing={listing} locale={locale} />
          ))}
        </div>
      </section>
    </div>
  );
}
