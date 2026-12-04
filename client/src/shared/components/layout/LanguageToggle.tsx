'use client';
import { pathLocale } from '@/shared/i18n/routing';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePublicRouter } from '@/shared/i18n/navigation';
import { persistLocale } from '@/shared/i18n/preference';
import { MdLanguage } from 'react-icons/md';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@/shared/utils/utils';

interface LanguageToggleProps {
  className?: string;
  compact?: boolean;
}

export function LanguageToggle({
  className,
  compact = false,
}: LanguageToggleProps) {
  const router = useRouter();
  const publicRouter = usePublicRouter();
  const locale = useLocale();
  const t = useTranslations();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={cn(
          'w-9 h-9 rounded-lg bg-card-hover border border-border opacity-50 shrink-0',
          className,
        )}
      />
    );
  }

  const isArabic = locale === 'ar';
  const switchLanguage = () => {
    const current = pathLocale(window.location.pathname);
    if (current) {
      const next = current === 'en' ? 'ar' : 'en';
      publicRouter.replace(
        (window.location.pathname.slice(3) || '/') +
          window.location.search +
          window.location.hash,
        { locale: next, scroll: false },
      );
    } else {
      persistLocale(locale === 'en' ? 'ar' : 'en');
      router.refresh();
    }
  };

  return (
    <button
      type="button"
      onClick={switchLanguage}
      className={cn(
        'flex items-center justify-center gap-1.5 px-2.5 h-8 md:h-9 rounded-lg',
        'bg-card-hover border border-border text-muted-foreground hover:text-primary hover:border-primary/60',
        'transition-all cursor-pointer shadow-sm text-xs font-medium select-none shrink-0',
        className,
      )}
      aria-label={
        isArabic ? t('language.switchToEnglish') : t('language.switchToArabic')
      }
      title={
        isArabic ? t('language.switchToEnglish') : t('language.switchToArabic')
      }
    >
      <MdLanguage className="text-[16px] md:text-[18px] shrink-0 text-primary" />
      {!compact && (
        <span className="font-semibold text-[11px] md:text-xs">
          {isArabic ? 'EN' : t('language.arabic')}
        </span>
      )}
    </button>
  );
}
