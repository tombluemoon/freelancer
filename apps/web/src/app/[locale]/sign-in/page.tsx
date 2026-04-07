import type { Locale } from '@freelancer/shared';
import { DemoAuthPanel } from '../../../components/demo-auth-panel';
import { EmailSignInForm } from '../../../components/email-sign-in-form';

export default async function SignInPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  return (
    <div className="grid gap-8">
      <section className="rounded-[2rem] border border-[var(--border)] bg-white/80 p-8">
        <p className="text-sm uppercase tracking-[0.24em] text-[var(--accent)]">Demo auth</p>
        <h1 className="mt-3 text-4xl font-semibold">Choose a role and explore the MVP</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--muted)]">
          The MVP now includes a working development email sign-in path and keeps demo role sessions available so you
          can test seeker, hirer, and admin flows without external provider setup.
        </p>
      </section>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <EmailSignInForm locale={locale} />
        <DemoAuthPanel locale={locale} />
      </div>
    </div>
  );
}
