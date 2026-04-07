import '../globals.css';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SUPPORTED_LOCALES, type Locale } from '@freelancer/shared';
import { Shell } from '../../components/shell';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
    notFound();
  }

  return <Shell locale={locale as Locale}>{children}</Shell>;
}
