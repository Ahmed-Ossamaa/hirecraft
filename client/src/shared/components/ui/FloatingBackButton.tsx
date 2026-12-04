'use client';

import { useLocalizedRouter as useRouter } from '@/shared/i18n/useLocalizedRouter';
import { MdArrowBack } from 'react-icons/md';
import { useTranslations } from 'next-intl';

export const FloatingBackButton = () => {
  const router = useRouter();
  const t = useTranslations();

  return (
    <div className="absolute top-4 start-4 sm:top-6 sm:start-6 z-50">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 px-4 py-2 bg-background/80 hover:bg-background backdrop-blur-md text-foreground rounded-full border border-border shadow-sm transition-all cursor-pointer"
        title={t('common.goBack')}
      >
        <MdArrowBack className="text-xl rtl:rotate-180" />
        <span className="font-medium text-sm hidden sm:inline">
          {t('common.back')}
        </span>
      </button>
    </div>
  );
};
