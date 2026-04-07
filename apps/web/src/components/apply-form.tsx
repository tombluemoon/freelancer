'use client';

import { useState } from 'react';

export function ApplyForm({
  listingId,
  userId,
  authToken,
}: {
  listingId: string;
  userId: string | null;
  authToken: string | null;
}) {
  const [coverNote, setCoverNote] = useState(
    'I can start quickly and I have experience with similar freelance assignments.',
  );
  const [status, setStatus] = useState<string | null>(null);

  async function submitApplication() {
    if (!userId) {
      setStatus('Please sign in with a demo seeker account first.');
      return;
    }

    const response = await fetch(`http://127.0.0.1:3001/api/v1/listings/${listingId}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-demo-user-id': userId,
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ coverNote }),
    });

    setStatus(response.ok ? 'Application sent.' : 'Unable to submit application in the current demo session.');
  }

  return (
    <div className="rounded-[2rem] border border-[var(--border)] bg-white/85 p-6">
      <h3 className="text-xl font-semibold">Apply in platform</h3>
      <textarea
        className="mt-4 min-h-32 w-full rounded-2xl border border-[var(--border)] bg-transparent p-4"
        value={coverNote}
        onChange={(event) => setCoverNote(event.target.value)}
      />
      <button
        type="button"
        className="mt-4 rounded-full bg-[var(--accent-strong)] px-5 py-3 text-sm font-semibold text-white"
        onClick={submitApplication}
      >
        Submit application
      </button>
      {status ? <p className="mt-3 text-sm text-[var(--muted)]">{status}</p> : null}
    </div>
  );
}
