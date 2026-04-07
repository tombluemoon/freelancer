import { getAdminListings } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function AdminListingsPage() {
  const session = await getDemoSession();
  const listings = session.userId ? await getAdminListings(session.userId) : [];

  return (
    <div className="grid gap-5">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <h1 className="text-4xl font-semibold">Listings</h1>
      </div>
      {listings.map((listing) => (
        <div key={listing.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-6">
          <div className="flex items-center justify-between">
            <strong>{listing.title}</strong>
            <span className="text-sm text-[var(--muted)]">{listing.status}</span>
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {listing.country} · {listing.city} · {listing.compensationAmount}
          </p>
        </div>
      ))}
    </div>
  );
}
