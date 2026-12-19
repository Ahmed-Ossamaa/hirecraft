'use client';

import { type SubmitEvent, useEffect, useRef, useState } from 'react';
import { isAxiosError } from 'axios';
import { MdPerson, MdPersonSearch, MdRefresh, MdSearch } from 'react-icons/md';
import type {
  Machine,
  MachineCategory,
  SearchByMachineIdParams,
  SearchByMachineIdExperienceLevel,
  WorkerProfileSearchResultDto,
} from '@/shared/api/generated/model';
import { useGetMatchingCriteria } from '@/shared/api/generated/jobs/jobs';
import { CandidateCard } from './CandidateCard';
import { useGetMachineCategories } from '@/shared/api/generated/machine-categories/machine-categories';
import { useGetMachines } from '@/shared/api/generated/machines/machines';
import { useSearchByMachineId } from '@/shared/api/generated/worker-profiles/worker-profiles';
import { CountryCitySelect } from '@/shared/components/ui/CountryCitySelect';
import { Button } from '@/shared/components/ui/Button';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { Pagination } from '@/shared/components/ui/Pagination';
import { Select } from '@/shared/components/ui/Select';
import { WorkerProfileSlideOver } from '@/features/worker-profiles/components/WorkerProfileSlideOver';
import { getApiError } from '@/shared/utils/error';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedField } from '@/shared/i18n/getLocalizedField';

const PAGE_SIZE = 10;

const EXPERIENCE_LEVEL_OPTIONS: SearchByMachineIdExperienceLevel[] = [
  'ENTRY_LEVEL',
  'SKILLED',
  'SENIOR',
  'EXPERT',
];

type SearchFilters = Omit<SearchByMachineIdParams, 'page' | 'limit'>;

interface CandidateSearchViewProps {
  jobId?: string;
}

export function CandidateSearchView({ jobId }: CandidateSearchViewProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [machineCategoryId, setMachineCategoryId] = useState('');
  const [machineId, setMachineId] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<
    SearchByMachineIdExperienceLevel | ''
  >('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<SearchFilters | null>(
    null,
  );
  const [appliedJobId, setAppliedJobId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null,
  );
  const initializedJobId = useRef<string | null>(null);

  const {
    data: matchingCriteriaResponse,
    isLoading: isLoadingMatchingCriteria,
    isFetching: isFetchingMatchingCriteria,
    isError: isMatchingCriteriaError,
    error: matchingCriteriaError,
    refetch: refetchMatchingCriteria,
  } = useGetMatchingCriteria(jobId ?? '', {
    query: { enabled: Boolean(jobId) },
  });
  const matchingCriteria = matchingCriteriaResponse?.data;

  useEffect(() => {
    if (!jobId) {
      initializedJobId.current = null;
      setAppliedJobId(null);
      return;
    }

    if (
      isFetchingMatchingCriteria ||
      !matchingCriteria ||
      initializedJobId.current === jobId
    ) {
      return;
    }

    setMachineCategoryId(matchingCriteria.machineCategoryId);
    setMachineId(matchingCriteria.machineId);
    setExperienceLevel(matchingCriteria.experienceLevel);
    setCountry(matchingCriteria.country);
    setCity(matchingCriteria.city);
    setPage(1);
    setAppliedFilters({
      machineCategoryId: matchingCriteria.machineCategoryId,
      machineId: matchingCriteria.machineId,
      experienceLevel: matchingCriteria.experienceLevel,
      country: matchingCriteria.country,
      city: matchingCriteria.city,
    });
    initializedJobId.current = jobId;
    setAppliedJobId(jobId);
  }, [jobId, matchingCriteria, isFetchingMatchingCriteria]);

  const {
    data: categoriesResponse,
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useGetMachineCategories({ limit: 100 });
  const {
    data: machinesResponse,
    isLoading: isLoadingMachines,
    isError: isMachinesError,
    refetch: refetchMachines,
  } = useGetMachines({ limit: 100 });

  const categories =
    (categoriesResponse?.data?.data as MachineCategory[] | undefined) ?? [];
  const machines =
    (machinesResponse?.data?.data as Machine[] | undefined) ?? [];
  const filteredMachines = machineCategoryId
    ? machines.filter((machine) => machine.categoryId === machineCategoryId)
    : machines;

  const canSearchAppliedFilters =
    appliedFilters !== null && (!jobId || appliedJobId === jobId);
  const isApplyingJobCriteria =
    Boolean(jobId) &&
    !isMatchingCriteriaError &&
    (isLoadingMatchingCriteria ||
      isFetchingMatchingCriteria ||
      (matchingCriteria !== undefined && appliedJobId !== jobId));
  const queryParams: SearchByMachineIdParams | undefined =
    canSearchAppliedFilters
      ? { ...appliedFilters, page, limit: PAGE_SIZE }
      : undefined;
  const {
    data: searchResponse,
    isFetching: isSearching,
    isError: isSearchError,
    error: searchError,
    refetch: refetchSearch,
  } = useSearchByMachineId(queryParams, {
    query: { enabled: canSearchAppliedFilters },
  });

  const searchPage = searchResponse?.data;
  const candidates =
    (searchPage?.data as WorkerProfileSearchResultDto[] | undefined) ?? [];
  const currentPage = searchPage?.page ?? page;
  const totalPages = currentPage + (searchPage?.hasNext ? 1 : 0);
  const accessDenied =
    isAxiosError(searchError) && searchError.response?.status === 403;
  const matchingCriteriaAccessDenied =
    isAxiosError(matchingCriteriaError) &&
    matchingCriteriaError.response?.status === 403;

  const handleSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!machineCategoryId && !machineId) return;

    const filters: SearchFilters = {};
    if (machineCategoryId) filters.machineCategoryId = machineCategoryId;
    if (machineId) filters.machineId = machineId;
    if (experienceLevel) filters.experienceLevel = experienceLevel;
    if (country) filters.country = country;
    if (city) filters.city = city;

    setPage(1);
    setAppliedJobId(jobId ?? null);
    setAppliedFilters(filters);
  };

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    setCity('');
  };

  const clearFilters = () => {
    setMachineCategoryId('');
    setMachineId('');
    setExperienceLevel('');
    setCountry('');
    setCity('');
    setAppliedFilters(null);
    setPage(1);
  };

  return (
    <div className="mx-auto mb-5 flex w-full max-w-5xl flex-1 flex-col space-y-6 py-2">
      <header className="flex items-center gap-3 pb-2">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <MdPersonSearch className="text-xl" />
        </div>
        <div>
          <h1 className="text-2xl font-headline font-semibold tracking-tight text-foreground">
            {t('companies.candidateSearch.title')}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t('companies.candidateSearch.subtitle')}
          </p>
        </div>
      </header>

      <form
        onSubmit={handleSearch}
        className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label={t('jobs.form.categoryLabel').replace(' *', '')}
            value={machineCategoryId}
            disabled={isLoadingCategories || isApplyingJobCriteria}
            onChange={(event) => {
              setMachineCategoryId(event.target.value);
              setMachineId('');
            }}
            options={[
              {
                label: t('companies.candidateSearch.allCategories'),
                value: '',
              },
              ...categories.map((category) => ({
                label: getLocalizedField(category, 'name', locale),
                value: category.id,
              })),
            ]}
          />
          <Select
            label={t('jobs.form.machineLabel').replace(' *', '')}
            value={machineId}
            disabled={isLoadingMachines || isApplyingJobCriteria}
            onChange={(event) => setMachineId(event.target.value)}
            options={[
              {
                label: machineCategoryId
                  ? t('companies.candidateSearch.anyMachineInCategory')
                  : t('companies.candidateSearch.selectMachine'),
                value: '',
              },
              ...filteredMachines.map((machine) => ({
                label: getLocalizedField(machine, 'name', locale),
                value: machine.id,
              })),
            ]}
          />
          <Select
            label={t('jobs.form.experienceLabel').replace(' *', '')}
            value={experienceLevel}
            disabled={isApplyingJobCriteria}
            onChange={(event) =>
              setExperienceLevel(
                event.target.value as SearchByMachineIdExperienceLevel | '',
              )
            }
            options={[
              {
                label: t('companies.candidateSearch.anyExperienceLevel'),
                value: '',
              },
              ...EXPERIENCE_LEVEL_OPTIONS.map((value) => ({
                value,
                label: t(`enums.experienceLevel.${value}`),
              })),
            ]}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CountryCitySelect
              countryLabel={t('jobs.form.countryLabel').replace(' *', '')}
              cityLabel={t('jobs.form.cityLabel').replace(' *', '')}
              country={country}
              city={city}
              onCountryChange={handleCountryChange}
              onCityChange={setCity}
              disabled={isApplyingJobCriteria}
            />
          </div>
        </div>

        {(isCategoriesError || isMachinesError) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <span>{t('companies.candidateSearch.failedToLoadFilters')}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (isCategoriesError) void refetchCategories();
                if (isMachinesError) void refetchMachines();
              }}
            >
              {t('companies.candidateSearch.tryAgain')}
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {t('companies.candidateSearch.selectCriteria')}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              disabled={
                isApplyingJobCriteria ||
                (!machineCategoryId &&
                  !machineId &&
                  !experienceLevel &&
                  !country &&
                  !city &&
                  !appliedFilters)
              }
            >
              {t('companies.candidateSearch.clear')}
            </Button>
            <Button
              type="submit"
              leftIcon={<MdSearch />}
              disabled={
                isSearching ||
                isApplyingJobCriteria ||
                (!machineCategoryId && !machineId) ||
                isLoadingCategories ||
                isLoadingMachines
              }
            >
              {isSearching
                ? t('companies.candidateSearch.searching')
                : t('companies.candidateSearch.searchCandidates')}
            </Button>
          </div>
        </div>
      </form>

      {jobId && isLoadingMatchingCriteria ? (
        <div
          className="space-y-3"
          aria-label={t('companies.candidateSearch.loadingMatchingCriteria')}
          aria-busy
        >
          <div className="h-20 animate-pulse rounded-xl border border-border/60 bg-card" />
          <div className="h-36 animate-pulse rounded-xl border border-border/60 bg-card" />
        </div>
      ) : jobId && isMatchingCriteriaError && !canSearchAppliedFilters ? (
        matchingCriteriaAccessDenied ? (
          <EmptyState
            icon={<MdPerson className="text-3xl" />}
            title={t('companies.candidateSearch.jobMatchingPlanTitle')}
            description={getApiError(
              matchingCriteriaError,
              t('companies.candidateSearch.jobMatchingPlanDescription'),
            )}
            actionText={t('companies.candidateSearch.viewPlans')}
            actionHref="/dashboard/company/billing"
          />
        ) : (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-card p-8 text-center shadow-sm"
          >
            <p className="mb-3 font-medium text-destructive">
              {getApiError(
                matchingCriteriaError,
                t('companies.candidateSearch.failedLoadMatching'),
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              leftIcon={<MdRefresh />}
              onClick={() => void refetchMatchingCriteria()}
            >
              {t('companies.candidateSearch.tryAgain')}
            </Button>
          </div>
        )
      ) : jobId && matchingCriteria && appliedJobId !== jobId ? (
        <div
          className="space-y-3"
          aria-label={t('companies.candidateSearch.applyingMatchingCriteria')}
          aria-busy
        >
          <div className="h-20 animate-pulse rounded-xl border border-border/60 bg-card" />
          <div className="h-36 animate-pulse rounded-xl border border-border/60 bg-card" />
        </div>
      ) : appliedFilters === null ? (
        <EmptyState
          icon={<MdPersonSearch className="text-3xl" />}
          title={t('companies.candidateSearch.searchForCandidates')}
          description={t(
            'companies.candidateSearch.searchForCandidatesDescription',
          )}
          className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card p-10 text-center shadow-sm md:p-14"
        />
      ) : isSearching ? (
        <div
          className="space-y-3"
          aria-label={t('companies.candidateSearch.loadingCandidates')}
          aria-busy
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-xl border border-border/60 bg-card p-4"
            >
              <div className="h-14 w-14 animate-pulse rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                <div className="h-3 w-56 max-w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : isSearchError ? (
        accessDenied ? (
          <EmptyState
            icon={<MdPerson className="text-3xl" />}
            title={t('companies.candidateSearch.candidateSearchPlanTitle')}
            description={getApiError(
              searchError,
              t('companies.candidateSearch.candidateSearchPlanDescription'),
            )}
            actionText={t('companies.candidateSearch.viewPlans')}
            actionHref="/dashboard/company/billing"
          />
        ) : (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/20 bg-card p-8 text-center shadow-sm"
          >
            <p className="mb-3 font-medium text-destructive">
              {getApiError(
                searchError,
                t('companies.candidateSearch.failedSearchCandidates'),
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              leftIcon={<MdRefresh />}
              onClick={() => void refetchSearch()}
            >
              {t('companies.candidateSearch.tryAgain')}
            </Button>
          </div>
        )
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={<MdPerson className="text-3xl" />}
          title={t('companies.candidateSearch.noMatchingCandidates')}
          description={t(
            'companies.candidateSearch.noMatchingCandidatesDescription',
          )}
          actionText={t('companies.candidateSearch.clearFilters')}
          onAction={clearFilters}
        />
      ) : (
        <>
          <div className="space-y-3">
            {candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onSelect={setSelectedCandidateId}
              />
            ))}
          </div>
          {(currentPage > 1 || searchPage?.hasNext) && (
            <div className="flex justify-center pt-2">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}

      <WorkerProfileSlideOver
        isOpen={selectedCandidateId !== null}
        onClose={() => setSelectedCandidateId(null)}
        workerProfileId={selectedCandidateId}
        companyMessaging
      />
    </div>
  );
}
