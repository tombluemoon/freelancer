import { CreateListingForm } from '../../../../../../components/create-listing-form';
import { getDemoSession } from '../../../../../../lib/auth';

export default async function NewListingPage() {
  const session = await getDemoSession();

  return (
    <div className="grid gap-6">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Create listing</p>
        <h1 className="mt-3 text-4xl font-semibold">Publish a new freelance opportunity</h1>
      </div>
      <CreateListingForm userId={session.userId} authToken={session.authToken} />
    </div>
  );
}
