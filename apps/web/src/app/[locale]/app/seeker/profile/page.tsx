import { getMe } from '../../../../../lib/api';
import { getDemoSession } from '../../../../../lib/auth';

export default async function SeekerProfilePage() {
  const session = await getDemoSession();
  const data = session.userId ? await getMe(session.userId) : null;

  return (
    <div className="grid gap-6 rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
      <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Seeker profile</p>
      <h1 className="text-4xl font-semibold">{data?.user.displayName ?? 'Sign in as a seeker'}</h1>
      <p className="text-lg leading-8 text-[var(--muted)]">
        {data?.seekerProfile
          ? 'This seeker profile is available for applications and inbox threads.'
          : 'No seeker profile is active in the current demo session.'}
      </p>
      <pre className="overflow-x-auto rounded-2xl bg-[var(--background)] p-5 text-sm">
        {JSON.stringify(data?.seekerProfile ?? null, null, 2)}
      </pre>
    </div>
  );
}
