import type { Locale } from '@freelancer/shared';
import { ApplyForm } from '../../../../components/apply-form';
import { getListing } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; listingId: string }>;
}) {
  const { listingId } = await params;
  const listing = await getListing(listingId);
  const session = await getDemoSession();

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
      <section className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">{listing.category}</p>
        <h1 className="mt-3 text-4xl font-semibold">{listing.title}</h1>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
          <span>{listing.compensationAmount}</span>
          <span>{listing.country}</span>
          <span>{listing.city}</span>
          <span>{listing.workMode}</span>
        </div>
        <p className="mt-8 text-lg leading-8 text-[var(--muted)]">{listing.description}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-[var(--background)] p-5">
            <h2 className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">Skills</h2>
            <p className="mt-3 text-base">{listing.skills.join(', ')}</p>
          </div>
          <div className="rounded-2xl bg-[var(--background)] p-5">
            <h2 className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">Languages</h2>
            <p className="mt-3 text-base">{listing.languageRequirements.join(', ')}</p>
          </div>
        </div>
      </section>
      <ApplyForm listingId={listingId} userId={session.userId} authToken={session.authToken} />
    </div>
  );
}
