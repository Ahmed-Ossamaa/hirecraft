import type { Locale } from './types';

/**
 * Returns BCP 47 language tag ensuring standard Latin digits (0-9)
 * even when formatting in Arabic.
 */
export function getIntlLocale(locale: Locale): string {
  return locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
}

/**
 * Formats a date using standard digits according to active locale.
 */
export function formatLocalizedDate(
  date: string | number | Date,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions,
): string {
  try {
    const d =
      typeof date === 'string' || typeof date === 'number'
        ? new Date(date)
        : date;
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    };
    return new Intl.DateTimeFormat(
      getIntlLocale(locale),
      defaultOptions,
    ).format(d);
  } catch {
    return String(date);
  }
}

/**
 * Formats a date & time using standard digits according to active locale.
 */
export function formatLocalizedDateTime(
  date: string | number | Date,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions,
): string {
  try {
    const d =
      typeof date === 'string' || typeof date === 'number'
        ? new Date(date)
        : date;
    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options,
    };
    return new Intl.DateTimeFormat(
      getIntlLocale(locale),
      defaultOptions,
    ).format(d);
  } catch {
    return String(date);
  }
}

/**
 * Formats numbers using standard Western digits (0-9).
 */
export function formatLocalizedNumber(
  value: number,
  locale: Locale,
  options?: Intl.NumberFormatOptions,
): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(locale), options).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Formats currency using standard Western digits (0-9).
 */
export function formatLocalizedCurrency(
  amount: number,
  currency: string = 'EGP',
  locale: Locale,
): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(locale), {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount} ${currency}`;
  }
}
