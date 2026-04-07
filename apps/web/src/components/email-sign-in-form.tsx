'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Locale } from '@freelancer/shared';
import { localizePath } from '../lib/api';

export function EmailSignInForm({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [email, setEmail] = useState('new-user@example.com');
  const [code, setCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function startSignIn() {
    const response = await fetch('http://127.0.0.1:3001/api/v1/auth/email/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    const payload = await response.json();
    setGeneratedCode(payload.code ?? null);
    setCode(payload.code ?? '');
    setStatus(response.ok ? payload.message : 'Unable to start email sign-in.');
  }

  async function verifySignIn() {
    const response = await fetch('http://127.0.0.1:3001/api/v1/auth/email/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, code }),
    });
    const payload = await response.json();

    if (!response.ok) {
      setStatus('Verification failed.');
      return;
    }

    document.cookie = `auth-token=${payload.token}; path=/`;
    document.cookie = `auth-user-id=${payload.user.id}; path=/`;
    document.cookie = `auth-role=${payload.user.enabledRoles?.[0] ?? 'seeker'}; path=/`;
    document.cookie = `demo-user-id=${payload.user.id}; path=/`;
    document.cookie = `demo-role=${payload.user.enabledRoles?.[0] ?? 'seeker'}; path=/`;
    router.push(localizePath(locale, '/app/onboarding'));
  }

  return (
    <div className="grid gap-4 rounded-[2rem] border border-[var(--border)] bg-white/80 p-6">
      <h2 className="text-2xl font-semibold">Email sign-in</h2>
      <p className="text-sm leading-6 text-[var(--muted)]">
        In development, the API returns the verification code directly so the full email login flow can be tested
        without an external provider.
      </p>
      <label className="grid gap-2">
        <span>Email</span>
        <input
          className="rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <button
        type="button"
        onClick={startSignIn}
        className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white"
      >
        Send verification code
      </button>
      <label className="grid gap-2">
        <span>Verification code</span>
        <input
          className="rounded-2xl border border-[var(--border)] bg-transparent px-4 py-3"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
      </label>
      {generatedCode ? <p className="text-sm text-[var(--accent-strong)]">Development code: {generatedCode}</p> : null}
      <button
        type="button"
        onClick={verifySignIn}
        className="rounded-full bg-[var(--accent-strong)] px-5 py-3 text-sm font-semibold text-white"
      >
        Verify and sign in
      </button>
      {status ? <p className="text-sm text-[var(--muted)]">{status}</p> : null}
    </div>
  );
}
