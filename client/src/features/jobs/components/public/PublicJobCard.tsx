'use client';

import React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Link from '@/shared/i18n/LocalizedLink';
import { Job } from '@/shared/api/generated/model';
import { MdWorkOutline, MdLocationOn } from 'react-icons/md';
import {
  formatTimeAgo,
  formatDateTimeTooltip,
  getIsoString,
} from '@/shared/utils/date-utils';

interface PublicJobCardProps {
  job: Job;
}

export const PublicJobCard: React.FC<PublicJobCardProps> = ({ job }) => {
  const t = useTranslations();
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const getLocationLabel = (type: 'countries' | 'cities', value?: string) => {
    if (!value) return '';
    const key = `locations.${type}.${value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')}`;
    return t.has(key) ? t(key) : value;
  };

  return (
    <Link
      href={`/jobs?jobId=${job.id}`}
      dir={dir}
      className="block bg-card rounded-2xl border border-border shadow-sm hover:border-primary/50 hover:shadow-md transition-all p-5"
    >
      <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
        <div>
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {job.title}
          </h3>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MdWorkOutline className="text-primary/70" />{' '}
              {job.jobType ? t(`enums.jobType.${job.jobType}`) : ''}
            </span>
            <span dir="auto" className="flex items-center gap-1.5">
              <MdLocationOn className="text-primary/70" />
              {[
                getLocationLabel('cities', job.city),
                getLocationLabel('countries', job.country),
              ]
                .filter(Boolean)
                .join(', ')}
            </span>
          </div>
        </div>
        {(job.publishedAt || job.createdAt) && (
          <time
            dateTime={getIsoString(job.publishedAt ?? job.createdAt)}
            title={formatDateTimeTooltip(
              job.publishedAt ?? job.createdAt,
              locale,
            )}
            suppressHydrationWarning
            className="shrink-0 text-sm font-medium text-foreground bg-secondary/10 text-secondary px-3 py-1.5 rounded-full"
          >
            {formatTimeAgo(job.publishedAt ?? job.createdAt, locale)}
          </time>
        )}
      </div>
    </Link>
  );
};
