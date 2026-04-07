'use client';

import { useState } from 'react';

export function SendMessageForm({
  threadId,
  userId,
  authToken,
}: {
  threadId: string;
  userId: string | null;
  authToken: string | null;
}) {
  const [message, setMessage] = useState('Thanks for the update. I can confirm my availability.');
  const [status, setStatus] = useState<string | null>(null);

  async function sendMessage() {
    if (!userId) {
      setStatus('Please sign in first.');
      return;
    }

    const response = await fetch(`http://127.0.0.1:3001/api/v1/threads/${threadId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-demo-user-id': userId,
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify({ body: message }),
    });

    setStatus(response.ok ? 'Message sent.' : 'Unable to send message.');
  }

  return (
    <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-5">
      <textarea
        className="min-h-28 w-full rounded-2xl border border-[var(--border)] bg-transparent p-4"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
      />
      <button
        type="button"
        onClick={sendMessage}
        className="mt-4 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white"
      >
        Send message
      </button>
      {status ? <p className="mt-3 text-sm text-[var(--muted)]">{status}</p> : null}
    </div>
  );
}
