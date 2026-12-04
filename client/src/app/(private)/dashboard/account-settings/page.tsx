'use client';

import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
import { useTranslations, useLocale } from 'next-intl';
import { LanguageToggle } from '@/shared/components/layout/LanguageToggle';

export default function AccountSettingsPage() {
  const t = useTranslations();
  const dir = useLocale() === 'ar' ? 'rtl' : 'ltr';
  return (
    <div
      dir={dir}
      className="flex-1 flex flex-col py-2 w-full max-w-3xl mx-auto space-y-6 mb-5"
    >
      <div>
        <h1 className="text-2xl font-headline font-semibold text-foreground tracking-tight">
          {t('dashboard.accountSettings')}
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('dashboard.accountSettingsDescription')}
        </p>
      </div>

      <div className="pt-2">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
