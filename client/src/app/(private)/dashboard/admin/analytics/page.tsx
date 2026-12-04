'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { MdBarChart } from 'react-icons/md';
import { GetOverviewStatsRange } from '@/shared/api/generated/model';
import { useMachineryCatalog } from '@/shared/api/use-machinery-catalog';
import { MachineryAnalyticsFilters } from '@/shared/components/analytics/MachineryAnalyticsFilters';
import {
  useGetOverviewStats,
  useGetUserGrowthMetrics,
  useGetRevenueMetrics,
  useGetRecruitmentMetrics,
  useGetMachineryMetrics,
} from '@/shared/api/generated/admin-analytics/admin-analytics';
import { AnalyticsTimeRangeSelector } from '@/features/admin/components/analytics/AnalyticsTimeRangeSelector';
import { AnalyticsKpiGrid } from '@/features/admin/components/analytics/AnalyticsKpiGrid';
import { UserGrowthChart } from '@/features/admin/components/analytics/UserGrowthChart';
import { RevenueAnalyticsCard } from '@/features/admin/components/analytics/RevenueAnalyticsCard';
import { RecruitmentStatusChart } from '@/features/admin/components/analytics/RecruitmentStatusChart';
import { MachineryDemandChart } from '@/shared/components/analytics/MachineryDemandChart';

export default function AdminAnalyticsPage() {
  const t = useTranslations();
  const [selectedRange, setSelectedRange] = useState<GetOverviewStatsRange>(
    GetOverviewStatsRange['30d'],
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedMachineId, setSelectedMachineId] = useState('');
  const machineryCatalogQuery = useMachineryCatalog();

  const overviewQuery = useGetOverviewStats({
    range: selectedRange,
  });

  const userGrowthQuery = useGetUserGrowthMetrics({
    range: selectedRange,
  });

  const revenueQuery = useGetRevenueMetrics();

  const recruitmentQuery = useGetRecruitmentMetrics({
    range: selectedRange,
  });

  const machineryQuery = useGetMachineryMetrics({
    machineId: selectedMachineId || undefined,
  });

  const isRefreshing =
    overviewQuery.isRefetching ||
    userGrowthQuery.isRefetching ||
    revenueQuery.isRefetching ||
    recruitmentQuery.isRefetching ||
    machineryQuery.isRefetching ||
    machineryCatalogQuery.isRefetching;

  const handleRefresh = () => {
    overviewQuery.refetch();
    userGrowthQuery.refetch();
    revenueQuery.refetch();
    recruitmentQuery.refetch();
    machineryQuery.refetch();
    machineryCatalogQuery.refetch();
  };

  const hasError =
    overviewQuery.isError ||
    userGrowthQuery.isError ||
    revenueQuery.isError ||
    recruitmentQuery.isError ||
    machineryQuery.isError ||
    machineryCatalogQuery.isError;

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <MdBarChart className="text-primary text-3xl shrink-0" />
            {t('admin.ui.platformAnalyticsIntelligence')}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t(
              'admin.ui.executiveKpisUserAcquisitionVelocityRecurringSubscriptionHealthAndMachineryMarketplaceLiquidity',
            )}
          </p>
        </div>

        <AnalyticsTimeRangeSelector
          selectedRange={selectedRange}
          onRangeChange={setSelectedRange}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      </div>

      {hasError && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center justify-between">
          <span>
            {t(
              'admin.ui.failedToLoadSomeAnalyticsDataPleaseCheckYourConnectionAndClickRefresh',
            )}
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            className="font-medium underline hover:opacity-80 cursor-pointer"
          >
            {t('admin.ui.retry')}
          </button>
        </div>
      )}

      {/* Top-Level Executive KPI Grid */}
      <AnalyticsKpiGrid
        metrics={overviewQuery.data?.data}
        isLoading={overviewQuery.isLoading}
      />

      {/* Primary Visualization: Full-Width User Registration Velocity */}
      <UserGrowthChart
        data={userGrowthQuery.data?.data}
        isLoading={userGrowthQuery.isLoading}
      />

      {/* Analytics Insights Grid: Revenue & Recruitment (Left) vs. Machinery Demand (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column: Stacked Revenue Health & Recruitment Status */}
        <div className="flex flex-col gap-6">
          <RevenueAnalyticsCard
            data={revenueQuery.data?.data}
            isLoading={revenueQuery.isLoading}
          />
          <RecruitmentStatusChart
            data={recruitmentQuery.data?.data}
            isLoading={recruitmentQuery.isLoading}
          />
        </div>

        {/* Right Column: Machinery Demand vs Worker Supply */}
        <div className="space-y-4">
          <MachineryAnalyticsFilters
            categories={machineryCatalogQuery.data?.categories ?? []}
            machines={machineryCatalogQuery.data?.machines ?? []}
            isLoading={machineryCatalogQuery.isLoading}
            selectedCategoryId={selectedCategoryId}
            selectedMachineId={selectedMachineId}
            onCategoryChange={(categoryId) => {
              setSelectedCategoryId(categoryId);
              setSelectedMachineId('');
            }}
            onMachineChange={setSelectedMachineId}
          />
          <MachineryDemandChart
            data={machineryQuery.data?.data}
            isLoading={machineryQuery.isLoading}
          />
        </div>
      </div>
    </div>
  );
}
