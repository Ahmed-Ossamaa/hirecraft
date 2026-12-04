'use client';

import React, { useState, useEffect } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { JobWithStatsDto } from '@/shared/api/generated/model';
import { useGetCompanyJobs } from '@/shared/api/generated/jobs/jobs';
import {
  MdWork,
  MdAdd,
  MdWorkOutline,
  MdSearch,
  MdClose,
  MdArrowUpward,
  MdArrowDownward,
  MdUnfoldMore,
} from 'react-icons/md';
import Link from '@/shared/i18n/LocalizedLink';
import { useSearchParams } from 'next/navigation';
import { useLocalizedRouter as useRouter } from '@/shared/i18n/useLocalizedRouter';
import { JobDetailsModal } from './JobDetailsModal';
import { EmployerJobTableRow } from './EmployerJobTableRow';
import { Button } from '@/shared/components/ui/Button';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Tabs } from '@/shared/components/ui/Tabs';
import { TableSkeleton } from '@/shared/components/ui/TableSkeleton';
import { useCompanySubscription } from '@/features/billing/api/useBilling';
import { CurrentSubscriptionDtoPlanId } from '@/shared/api/generated/model';
import { useTranslations } from 'next-intl';

const candidateSearchPlanIds = new Set<string>([
  CurrentSubscriptionDtoPlanId['professional-monthly'],
  CurrentSubscriptionDtoPlanId['professional-yearly'],
  CurrentSubscriptionDtoPlanId['enterprise-monthly'],
  CurrentSubscriptionDtoPlanId['enterprise-yearly'],
]);

export const EmployerJobsList: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { subscription } = useCompanySubscription();
  const t = useTranslations();

  const currentStatus = searchParams.get('status') || 'ALL';
  const currentSearch = searchParams.get('search') || '';
  const currentSortBy = searchParams.get('sortBy') || 'date';
  const currentSortOrder = searchParams.get('order') || 'DESC';

  const currentPage = Number(searchParams.get('page')) || 1;

  const { data: jobsRes, isLoading } = useGetCompanyJobs({
    page: currentPage,
    limit: 10,
    status: currentStatus !== 'ALL' ? (currentStatus as any) : undefined,
    search: currentSearch || undefined,
    sortBy: currentSortBy || undefined,
    order: (currentSortOrder as any) || undefined,
  });

  const jobs = (jobsRes?.data?.data || []) as JobWithStatsDto[];
  const hasCandidateSearchAccess = candidateSearchPlanIds.has(
    subscription?.planId ?? '',
  );
  const meta = {
    totalPages: jobsRes?.data?.totalPages || 1,
    total: jobsRes?.data?.total || 0,
    page: jobsRes?.data?.page || 1,
    lastPage: jobsRes?.data?.totalPages || 1,
  };

  const [searchValue, setSearchValue] = useState(currentSearch);
  const [selectedJob, setSelectedJob] = useState<JobWithStatsDto | null>(null);

  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  const debouncedUpdateSearch = useDebouncedCallback((val: string) => {
    updateFilters({ search: val, page: 1 });
  }, 400);

  const updateFilters = (updates: {
    status?: string;
    search?: string;
    page?: number;
    sortBy?: string;
    sortOrder?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    if (updates.status !== undefined) {
      if (updates.status === 'ALL') {
        params.delete('status');
      } else {
        params.set('status', updates.status);
      }
      params.delete('page'); // Reset page on status change
    }

    if (updates.search !== undefined) {
      if (updates.search) {
        params.set('search', updates.search);
      } else {
        params.delete('search');
      }
      params.delete('page'); // Reset page on search change
    }

    if (updates.page !== undefined) {
      if (updates.page > 1) {
        params.set('page', updates.page.toString());
      } else {
        params.delete('page');
      }
    }

    if (updates.sortBy !== undefined) {
      if (updates.sortBy) {
        params.set('sortBy', updates.sortBy);
      } else {
        params.delete('sortBy');
      }
    }

    if (updates.sortOrder !== undefined) {
      if (updates.sortOrder) {
        params.set('order', updates.sortOrder);
      } else {
        params.delete('order');
      }
    }

    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleSort = (field: string) => {
    if (currentSortBy === field) {
      // Toggle order
      if (currentSortOrder === 'ASC') {
        updateFilters({ sortBy: field, sortOrder: 'DESC', page: 1 });
      } else {
        updateFilters({ sortBy: field, sortOrder: 'ASC', page: 1 });
      }
    } else {
      updateFilters({ sortBy: field, sortOrder: 'ASC', page: 1 });
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (currentSortBy !== field) {
      return (
        <MdUnfoldMore className="inline-block ms-1 text-sm text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
      );
    }
    return currentSortOrder === 'ASC' ? (
      <MdArrowUpward className="inline-block ms-1 text-sm text-primary" />
    ) : (
      <MdArrowDownward className="inline-block ms-1 text-sm text-primary" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-2">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
          <MdWork className="text-xl" />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-headline font-semibold text-foreground tracking-tight">
              {t('jobs.managementTitle')}
            </h1>
            {isLoading ? (
              <span className="w-14 h-5 bg-muted/60 animate-pulse rounded-full inline-block align-middle" />
            ) : (
              <span className="text-xs text-muted-foreground font-medium">
                ({t('jobs.jobCount', { count: meta.total })})
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t('jobs.managementSubtitle')}
          </p>
        </div>
      </div>

      {/* Status Tabs & Action */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <Tabs
            tabs={[
              { id: 'ALL', label: t('jobs.tabs.all') },
              { id: 'PUBLISHED', label: t('jobs.tabs.published') },
              { id: 'DRAFT', label: t('jobs.tabs.draft') },
              { id: 'CLOSED', label: t('jobs.tabs.closed') },
            ]}
            activeTab={currentStatus}
            onTabChange={(id) => updateFilters({ status: id })}
          />
          <Link
            href="/dashboard/company/jobs/create"
            className="shrink-0 mb-2 ms-4"
          >
            <Button size="sm" leftIcon={<MdAdd className="text-lg" />}>
              {t('jobs.postNewJob')}
            </Button>
          </Link>
        </div>

        {/* Search Toolbar */}
        <div className="flex items-center gap-3 w-full bg-card p-1.5 rounded-xl border border-border/40 shadow-sm focus-within:border-primary/50 transition-colors">
          <div className="flex items-center flex-1 gap-2 px-3">
            <MdSearch className="text-muted-foreground text-xl" />
            <input
              type="text"
              placeholder={t('jobs.searchPlaceholder')}
              className="bg-transparent border-none outline-none text-sm w-full py-1.5 text-foreground placeholder:text-muted-foreground"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                debouncedUpdateSearch(e.target.value);
              }}
            />
            {searchValue && (
              <button
                onClick={() => {
                  setSearchValue('');
                  debouncedUpdateSearch.cancel();
                  updateFilters({ search: '', page: 1 });
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <MdClose />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table */}
      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : jobs.length === 0 ? (
        <div className="bg-card rounded-xl border border-border/40 p-10 shadow-sm">
          <EmptyState
            icon={<MdWorkOutline className="text-3xl" />}
            title={
              currentSearch
                ? t('jobs.empty.noMatchingTitle')
                : t('jobs.empty.noJobsTitle')
            }
            description={
              currentSearch
                ? t('jobs.empty.noMatchingDescription', {
                    search: currentSearch,
                  })
                : currentStatus === 'ALL'
                  ? t('jobs.empty.noJobsDescription')
                  : t('jobs.empty.noStatusJobsDescription', {
                      status: currentStatus.toLowerCase(),
                    })
            }
            actionText={
              currentStatus === 'ALL' && !currentSearch
                ? t('jobs.empty.postFirstJob')
                : t('jobs.empty.clearFilters')
            }
            onAction={
              currentStatus === 'ALL' && !currentSearch
                ? () => router.push('/dashboard/company/jobs/create')
                : () => {
                    setSearchValue('');
                    debouncedUpdateSearch.cancel();
                    updateFilters({ search: '', status: 'ALL' });
                  }
            }
          />
        </div>
      ) : (
        <div
          className={`bg-card rounded-xl border border-border/40 shadow-sm transition-opacity opacity-100`}
        >
          <div className="overflow-x-auto pb-2">
            <table className="w-full text-start text-sm whitespace-nowrap [&_th:first-child]:text-start [&_td:first-child]:text-start [&_th:last-child]:text-end [&_td:last-child]:text-end">
              <thead className="bg-muted/30 border-b border-border/40 text-[11px] font-semibold text-muted-foreground uppercase tracking-widest [&>tr>th:first-child]:rounded-s-xl [&>tr>th:last-child]:rounded-e-xl">
                <tr>
                  <th className="px-5 py-3 font-medium">
                    {t('jobs.table.title')}
                  </th>
                  <th
                    className="px-5 py-3 font-medium cursor-pointer group hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort('status')}
                  >
                    <span className="inline-flex items-center">
                      {t('jobs.table.status')} <SortIcon field="status" />
                    </span>
                  </th>
                  <th className="px-5 py-3 font-medium">
                    {t('jobs.table.type')}
                  </th>
                  <th
                    className="px-5 py-3 font-medium text-center cursor-pointer group hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort('applicants')}
                  >
                    <span className="inline-flex items-center justify-center">
                      {t('jobs.table.applicants')}{' '}
                      <SortIcon field="applicants" />
                    </span>
                  </th>
                  <th
                    className="px-5 py-3 font-medium cursor-pointer group hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort('date')}
                  >
                    <span className="inline-flex items-center">
                      {t('jobs.table.posted')} <SortIcon field="date" />
                    </span>
                  </th>
                  <th className="px-5 py-3 font-medium text-center">
                    {t('jobs.table.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {jobs.map((job) => (
                  <EmployerJobTableRow
                    key={job.id}
                    job={job}
                    onSelect={setSelectedJob}
                    hasCandidateSearchAccess={hasCandidateSearchAccess}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages >= 1 && (
        <div className="flex justify-center items-center pt-2">
          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(page) => updateFilters({ page })}
          />
        </div>
      )}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
};
