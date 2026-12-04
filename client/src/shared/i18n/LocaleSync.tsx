'use client';
import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { persistLocale } from './preference';
import { isLocale } from './routing';
export function LocaleSync() {
  const locale = useLocale();
  useEffect(() => {
    if (isLocale(locale)) persistLocale(locale);
  }, [locale]);
  return null;
}
