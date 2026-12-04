import { cookies } from 'next/headers';
import { setRequestLocale } from 'next-intl/server';
import { AppDocument } from '@/shared/components/layout/AppDocument';
import { MessageScope } from '@/shared/i18n/MessageScope';
import { LOCALE_COOKIE } from '@/shared/i18n/routing';
import { LocaleToaster } from '@/shared/components/ui/LocaleToaster';
import { ColdStartBanner } from '@/shared/providers/query-provider';
export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale =
    (await cookies()).get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
  setRequestLocale(locale);
  return (
    <AppDocument locale={locale}>
      <MessageScope locale={locale} scope="shell">
        {children}
        <LocaleToaster />
        <ColdStartBanner />
      </MessageScope>
    </AppDocument>
  );
}
