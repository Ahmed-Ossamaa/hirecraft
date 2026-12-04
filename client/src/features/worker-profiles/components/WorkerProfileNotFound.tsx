'use client';

import Link from '@/shared/i18n/LocalizedLink';
import { useTranslations, useLocale } from 'next-intl';

export function WorkerProfileNotFound() {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);

  return (
    <div
      dir={dir}
      className="min-h-screen flex items-center justify-center bg-background px-4 py-12"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <h1 className="text-2xl font-headline font-semibold text-foreground">
          {t('dashboard.workerPublicProfile.notFound')}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t('dashboard.workerPublicProfile.notFoundDescription')}
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-background transition hover:bg-primary-hover"
        >
          {t('dashboard.workerPublicProfile.returnDashboard')}
        </Link>
      </div>
    </div>
  );
}
