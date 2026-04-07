'use client';

import { useState } from 'react';

const initialState = {
  title: 'Weekend Pop-Up Retail Assistant',
  description:
    'Support a weekend retail activation, greet visitors, manage stock checks, and help with customer questions.',
  category: 'Retail',
  skills: 'Customer service, Retail, English',
  compensationType: 'daily',
  compensationAmount: 'JPY 16,000 / day',
  workMode: 'on-site',
  remote: false,
  country: 'Japan',
  city: 'Osaka',
  timezone: 'Asia/Tokyo',
  languageRequirements: 'Japanese, English',
};

export function CreateListingForm({ userId, authToken }: { userId: string | null; authToken: string | null }) {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState<string | null>(null);

  async function submitListing() {
    if (!userId) {
      setStatus('Please sign in as a hirer first.');
      return;
    }

    const response = await fetch('http://127.0.0.1:3001/api/v1/listings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-demo-user-id': userId,
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({
        ...form,
        skills: form.skills.split(',').map((item) => item.trim()),
        languageRequirements: form.languageRequirements.split(',').map((item) => item.trim()),
      }),
    });

    setStatus(response.ok ? 'Draft listing created.' : 'Unable to create listing with the current demo session.');
  }

  return (
    <div className="grid gap-4 rounded-[2rem] border border-[var(--border)] bg-white/80 p-6">
      {Object.entries(form).map(([key, value]) =>
        typeof value === 'boolean' ? (
          <label key={key} className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={value}
              onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.checked }))}
            />
            <span className="capitalize">{key}</span>
          </label>
        ) : (
          <label key={key} className="grid gap-2">
            <span className="capitalize">{key}</span>
            <input
              className="rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3"
              value={value}
              onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
            />
          </label>
        ),
      )}
      <button
        type="button"
        onClick={submitListing}
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white"
      >
        Create draft listing
      </button>
      {status ? <p className="text-sm text-[var(--muted)]">{status}</p> : null}
    </div>
  );
}
