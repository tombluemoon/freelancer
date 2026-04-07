import { ListingCard } from '../../../components/listing-card';
import { getListings } from '../../../lib/api';
import type { Locale } from '@freelancer/shared';

export default async function ListingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const listings = await getListings(resolvedSearchParams);

  return (
    <div className="grid gap-8">
      <section className="rounded-[2rem] border border-[var(--border)] bg-white/70 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Discovery</p>
        <h1 className="mt-3 text-4xl font-semibold">Find freelance work around the world</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--muted)]">
          Search open listings by keyword, location, and work mode. The first release is optimized for quick gig and
          freelance matching.
        </p>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} locale={locale} />
        ))}
      </div>
    </div>
  );
}
