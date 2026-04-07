import { getAdminUsers } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function AdminUsersPage() {
  const session = await getDemoSession();
  const users = session.userId ? await getAdminUsers(session.userId) : [];

  return (
    <div className="grid gap-5">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <h1 className="text-4xl font-semibold">Users</h1>
      </div>
      {users.map((user) => (
        <div key={user.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-6">
          <div className="flex items-center justify-between">
            <strong>{user.displayName}</strong>
            <span className="text-sm text-[var(--muted)]">{user.enabledRoles.join(', ')}</span>
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">{user.email}</p>
        </div>
      ))}
    </div>
  );
}
