'use client';

import { useTranslations } from 'next-intl';
import { MdRefresh } from 'react-icons/md';
import { Button } from '@/shared/components/ui/Button';
import { GetOverviewStatsRange } from '@/shared/api/generated/model';

interface AnalyticsTimeRangeSelectorProps {
  selectedRange: GetOverviewStatsRange;
  onRangeChange: (range: GetOverviewStatsRange) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const RANGE_OPTIONS: { labelKey: string; value: GetOverviewStatsRange }[] = [
  { labelKey: 'admin.ui.7Days', value: GetOverviewStatsRange['7d'] },
  { labelKey: 'admin.ui.30Days', value: GetOverviewStatsRange['30d'] },
  { labelKey: 'admin.ui.90Days', value: GetOverviewStatsRange['90d'] },
  { labelKey: 'admin.ui.12Months', value: GetOverviewStatsRange['12m'] },
  { labelKey: 'admin.ui.allTime', value: GetOverviewStatsRange.all },
];

export function AnalyticsTimeRangeSelector({
  selectedRange,
  onRangeChange,
  onRefresh,
  isRefreshing = false,
}: AnalyticsTimeRangeSelectorProps) {
  const t = useTranslations();
  return (
    <div className="flex  items-center justify-between gap-3 whitespace-nowrap">
      <div className="inline-flex items-center p-1 rounded-xl bg-card border border-border shadow-xs">
        {RANGE_OPTIONS.map((opt) => {
          const isActive = selectedRange === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onRangeChange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground hover:bg-card-hover'
              }`}
            >
              {t(opt.labelKey)}
            </button>
          );
        })}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onRefresh}
        disabled={isRefreshing}
        title={t('admin.ui.refreshAnalyticsData')}
        className="flex items-center cursor-pointer p-2 group"
      >
        <MdRefresh
          className={`text-base text-primary group-hover:rotate-90  ${isRefreshing ? 'animate-spin' : ''}`}
        />
      </Button>
    </div>
  );
}
