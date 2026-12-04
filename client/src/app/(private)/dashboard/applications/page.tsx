'use client';

import { ApplicationsList } from '@/features/applications/components/ApplicationsList';
import { useTranslations, useLocale } from 'next-intl';

export default function ApplicationsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  return (
    <div
      dir={dir}
      className="flex-1 flex flex-col py-2 w-full max-w-5xl mx-auto space-y-6 mb-5"
    >
      <div>
        <h1 className="text-2xl font-headline font-semibold text-foreground tracking-tight">
          {t('dashboard.myApplications')}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {t('dashboard.applicationsDescription')}
        </p>
      </div>

      <ApplicationsList />
    </div>
  );
}
