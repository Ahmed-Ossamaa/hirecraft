import { JobCard } from './JobCard';
import type { Job } from '@/shared/api/generated/model/job';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/shared/i18n/types';

interface JobFeedSectionProps {
  initialJobs: Job[];
  locale: Locale;
}

export async function JobFeedSection({
  initialJobs,
  locale,
}: JobFeedSectionProps) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <section dir={dir} className="w-full bg-background py-space-3xl">
      <div className="mx-auto max-w-360 px-margin-mobile lg:px-margin-desktop">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-2xl">
          <div className="flex flex-col gap-space-2xs">
            <div className="flex items-center gap-space-2xs">
              <span className="font-label-spec text-label-spec text-primary uppercase font-semibold">
                {t('pages.home.jobs.eyebrow')}
              </span>
              <span className="h-1 w-8 bg-primary rounded-full"></span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-foreground font-medium">
              {t('pages.home.jobs.title')}
            </h2>
            <p className="font-body-md text-body-md text-muted-foreground">
              {t('pages.home.jobs.description')}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-gutter-desktop md:grid-cols-2 lg:grid-cols-3">
          {initialJobs.length ? (
            initialJobs.map((job) => (
              <JobCard key={job.id} job={job} locale={locale} />
            ))
          ) : (
            <p className="col-span-full rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              {t('pages.home.jobs.empty')}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
