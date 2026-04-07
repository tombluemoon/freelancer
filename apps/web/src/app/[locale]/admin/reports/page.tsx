import { getAdminReports } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function AdminReportsPage() {
  const session = await getDemoSession();
  const reports = session.userId ? await getAdminReports(session.userId) : [];

  return (
    <div className="grid gap-5">
      <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <h1 className="text-4xl font-semibold">Reports</h1>
      </div>
      {reports.map((report) => (
        <div key={report.id} className="rounded-[1.75rem] border border-[var(--border)] bg-white/75 p-6">
          <div className="flex items-center justify-between">
            <strong>{report.targetType}</strong>
            <span className="text-sm text-[var(--muted)]">{report.status}</span>
          </div>
          <p className="mt-2 text-sm text-[var(--muted)]">{report.reason}</p>
        </div>
      ))}
    </div>
  );
}
