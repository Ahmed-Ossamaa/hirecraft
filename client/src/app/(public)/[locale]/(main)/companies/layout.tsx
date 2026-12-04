import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { MessageScope } from '@/shared/i18n/MessageScope';
import { isLocale } from '@/shared/i18n/routing';
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  return (
    <MessageScope locale={locale} scope="companies">
      {children}
    </MessageScope>
  );
}
