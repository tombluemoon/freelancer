import { SendMessageForm } from '../../../../components/send-message-form';
import { getMessages, getThreads } from '../../../../lib/api';
import { getDemoSession } from '../../../../lib/auth';

export default async function InboxPage() {
  const session = await getDemoSession();
  const threads = session.userId ? await getThreads(session.userId) : [];
  const firstThread = threads[0] ?? null;
  const messages = session.userId && firstThread ? await getMessages(session.userId, firstThread.id) : [];

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Inbox</p>
        <h1 className="mt-3 text-4xl font-semibold">Application threads</h1>
        <div className="mt-6 grid gap-4">
          {threads.map((thread) => (
            <div key={thread.id} className="rounded-2xl bg-[var(--background)] p-4">
              <strong>{thread.id}</strong>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Application {thread.applicationId} · {thread.locked ? 'Locked' : 'Open'}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="grid gap-4">
        <div className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
          <h2 className="text-2xl font-semibold">Messages</h2>
          <div className="mt-5 grid gap-4">
            {messages.map((message) => (
              <div key={message.id} className="rounded-2xl bg-[var(--background)] p-4">
                <p className="text-sm leading-6">{message.body}</p>
                <span className="mt-2 block text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                  {message.senderUserId}
                </span>
              </div>
            ))}
          </div>
        </div>
        {firstThread ? (
          <SendMessageForm threadId={firstThread.id} userId={session.userId} authToken={session.authToken} />
        ) : null}
      </section>
    </div>
  );
}
