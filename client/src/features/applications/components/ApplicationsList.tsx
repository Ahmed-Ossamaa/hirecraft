'use client';

import React, { useState } from 'react';
import { useGetMyApplications } from '@/shared/api/generated/job-applications/job-applications';
import { ApplicationStatusBadge } from './ApplicationStatusBadge';
import { Button } from '@/shared/components/ui/Button';
import { Pagination } from '@/shared/components/ui/Pagination';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { MdWorkOutline, MdMessage } from 'react-icons/md';
import Link from '@/shared/i18n/LocalizedLink';
import { formatTimeAgo } from '@/shared/utils/date-utils';
import { CandidateApplicationResponseDto } from '@/shared/api/generated/model';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';
import { useAuthStore } from '@/shared/stores/auth-store';
import { messageRoute } from '@/features/messages/utils';

export const ApplicationsList: React.FC = () => {
  const t = useTranslations();
  const locale = useLocale();
  const userId = useAuthStore((state) => state.user?.id);
  const dir = locale === 'ar' ? ('rtl' as const) : ('ltr' as const);
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError, error } = useGetMyApplications({
    page,
    limit,
  });

  if (isLoading) {
    return (
      <div
        dir={dir}
        className="bg-card p-8 rounded-2xl border border-border shadow-sm flex items-center justify-center min-h-75"
      >
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        dir={dir}
        className="bg-card p-8 rounded-2xl border border-border shadow-sm text-center"
      >
        <p className="text-red-500 mb-2">
          {t('dashboard.applicationsList.loadFailed')}
        </p>
        <p className="text-sm text-muted-foreground">
          {getApiError(error, t('dashboard.applicationsList.tryAgain'))}
        </p>
      </div>
    );
  }

  const applications: CandidateApplicationResponseDto[] =
    data?.data?.data || [];
  const totalPages = data?.data?.totalPages || 1;

  if (applications.length === 0) {
    return (
      <EmptyState
        icon={<MdWorkOutline className="text-3xl text-primary" />}
        iconWrapperClassName="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4"
        title={t('dashboard.applicationsList.emptyTitle')}
        description={t('dashboard.applicationsList.emptyDescription')}
        actionText={t('dashboard.applicationsList.browseJobs')}
        actionHref="/jobs"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 ">
        {applications.map((app) => (
          <div
            dir={dir}
            key={app.id}
            className="bg-card p-4 sm:p-5 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
                  <h3 className="font-headline font-semibold text-xs sm:text-base md:text-lg text-foreground hover:text-primary transition-colors wrap-break-word">
                    <Link href={`/jobs?jobId=${app.jobId}`} dir="auto">
                      {app.jobTitle ||
                        t('dashboard.applicationsList.jobApplication')}
                    </Link>
                  </h3>
                  <div className="shrink-0 text-xs sm:text-base">
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                </div>

                <div className="flex items-center text-xs text-muted-foreground mb-3 flex-wrap gap-2">
                  <span>
                    {t('dashboard.applicationsList.applied', {
                      time: formatTimeAgo(app.createdAt, locale),
                    })}
                  </span>
                </div>

                {app.coverLetter && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-xs font-medium text-foreground mb-1">
                      {t('dashboard.applicationsList.coverLetter')}:
                    </p>
                    <p
                      dir="auto"
                      className="text-xs text-muted-foreground line-clamp-2 italic wrap-break-word"
                    >
                      "{app.coverLetter}"
                    </p>
                  </div>
                )}
              </div>

              <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0 flex flex-col gap-2">
                {app.companyId && userId && (
                  <Link
                    href={messageRoute({
                      companyId: app.companyId,
                      candidateId: userId,
                    })}
                    className="block w-full"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                      leftIcon={<MdMessage />}
                    >
                      {t('dashboard.applicationsList.messageCompany')}
                    </Button>
                  </Link>
                )}
                <Link
                  href={`/jobs?jobId=${app.jobId}`}
                  className="block w-full"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    {t('dashboard.applicationsList.viewJob')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 0 && (
        <div className="flex justify-center items-center pt-4">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
