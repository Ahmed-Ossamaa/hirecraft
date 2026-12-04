'use client';

import { Toaster } from 'sonner';
import { useTranslations, useLocale } from 'next-intl';

/** Keeps notification placement aligned with the active document direction. */
export function LocaleToaster() {
  const t = useTranslations();
  const locale = useLocale();
  const isRtl = locale === 'ar';

  return <Toaster richColors position={isRtl ? 'top-left' : 'top-right'} />;
}
