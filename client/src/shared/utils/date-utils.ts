/**
 * Converts a date string or Date object into a short relative time string.
 * Examples: "just now", "1m ago", "5h ago", "2d ago", "3w ago", "4mo ago", "1y ago".
 */
export function formatTimeAgo(
  dateInput: string | Date | number | undefined | null,
  locale: 'en' | 'ar' = 'en',
): string {
  if (!dateInput) return '';

  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (locale === 'ar') {
    const relativeTime = new Intl.RelativeTimeFormat('ar', {
      numeric: 'auto',
      style: 'short',
    });
    if (seconds < 10) return relativeTime.format(0, 'second');
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return relativeTime.format(-minutes, 'minute');
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return relativeTime.format(-hours, 'hour');
    const days = Math.floor(hours / 24);
    if (days < 7) return relativeTime.format(-days, 'day');
    const weeks = Math.floor(days / 7);
    if (weeks < 4.35) return relativeTime.format(-weeks, 'week');
    const months = Math.floor(days / 30.44);
    if (months < 12) return relativeTime.format(-months, 'month');
    return relativeTime.format(-Math.floor(days / 365.25), 'year');
  }

  if (seconds < 10) {
    return 'just now';
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }

  const weeks = Math.floor(days / 7);
  if (weeks < 4.35) {
    return `${weeks}w ago`;
  }

  const months = Math.floor(days / 30.44);
  if (months < 12) {
    return `${months}mo ago`;
  }

  const years = Math.floor(days / 365.25);
  return `${years}y ago`;
}

export function formatDate(
  dateStr?: string | Date | number | null,
  locale: 'en' | 'ar' = 'en',
): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns a standardized full date & time string for tooltips (e.g. "11/1/2026, 7:00:00 AM").
 * Returns undefined if date input is missing or invalid.
 */
export function formatDateTimeTooltip(
  dateInput?: string | Date | number | null,
  locale: 'en' | 'ar' = 'en',
): string | undefined {
  if (!dateInput) return undefined;
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return undefined;
  return date.toLocaleString(locale === 'ar' ? 'ar-EG' : undefined);
}

/**
 * Returns valid ISO string (UTC) for HTML <time dateTime="..."> attributes, or undefined.
 */
export function getIsoString(
  dateInput?: string | Date | number | null,
): string | undefined {
  if (!dateInput) return undefined;
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return undefined;
  return date.toISOString();
}
