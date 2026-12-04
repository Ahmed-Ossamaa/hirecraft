'use client';

import { SavedJobsList } from '@/features/jobs/components/public/SavedJobsList';
import { useTranslations, useLocale } from 'next-intl';

export default function SavedJobsPage() {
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
          {t('dashboard.savedJobs')}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {t('dashboard.savedJobsDescription')}
        </p>
      </div>

      <SavedJobsList />
    </div>
  );
}
