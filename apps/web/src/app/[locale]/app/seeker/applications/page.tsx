import { getApplications } from '../../../../../lib/api';
import { getDemoSession } from '../../../../../lib/auth';

export default async function ApplicationsPage() {
  const session = await getDemoSession();
  const applications = session.userId ? await getApplications(session.userId) : [];

  return (
    <div className="grid gap-5">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Applications</p>
        <h1 className="mt-3 text-4xl font-semibold">Track applications in one place</h1>
      </div>
      {applications.map((application) => (
        <div key={application.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-6">
          <div className="flex items-center justify-between">
            <strong>{application.listingId}</strong>
            <span className="text-sm text-[var(--muted)]">{application.status}</span>
          </div>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{application.coverNote}</p>
        </div>
      ))}
    </div>
  );
}
