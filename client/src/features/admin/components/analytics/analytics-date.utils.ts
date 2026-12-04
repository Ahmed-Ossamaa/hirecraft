import type { AdminUserGrowthResponseDtoGranularity } from '@/shared/api/generated/model';

export interface PeriodLabelResult {
  title: string;
  badge: 'daily' | 'weekly' | 'monthly';
}

/**
 * Formats a time-series bucket timestamp into an informative, range-aware label and badge.
 * Handles single days, weekly spans (Monday - Sunday), and monthly labels.
 */
export function formatPeriodLabel(
  dateStr: string,
  granularity: AdminUserGrowthResponseDtoGranularity | undefined,
  locale: string,
): PeriodLabelResult {
  if (!dateStr) return { title: '', badge: 'daily' };
  const parts = dateStr.split('-').map(Number);

  if (granularity === 'week' && parts.length >= 3) {
    const [year, month, day] = parts;
    const start = new Date(year, month - 1, day);
    const end = new Date(year, month - 1, day + 6);

    const title = new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).formatRange(start, end);

    return {
      title,
      badge: 'weekly',
    };
  }

  if (granularity === 'month') {
    const [year, month] = parts;
    const d = new Date(year, month - 1, 1);
    return {
      title: d.toLocaleDateString(locale, { month: 'long', year: 'numeric' }),
      badge: 'monthly',
    };
  }

  // Daily default
  if (parts.length >= 3) {
    const [year, month, day] = parts;
    const d = new Date(year, month - 1, day);
    return {
      title: d.toLocaleDateString(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      badge: 'daily',
    };
  }

  return { title: dateStr, badge: 'daily' };
}

/**
 * Formats a time-series bucket timestamp for the X-axis tick display.
 */
export function formatAxisTick(
  dateStr: string,
  granularity: AdminUserGrowthResponseDtoGranularity | undefined,
  locale: string,
): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  const [year, month, day = 1] = parts;
  const d = new Date(year, month - 1, day);

  // If granularity is monthly (or date string is YYYY-MM), show "Oct '26"
  if (granularity === 'month' || parts.length === 2) {
    return d.toLocaleDateString(locale, { month: 'short', year: '2-digit' });
  }

  // for Daily and weekly intervals show "Oct 12"
  return d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
}
