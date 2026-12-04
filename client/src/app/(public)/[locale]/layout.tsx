import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { isLocale, locales } from '@/shared/i18n/routing';
import { MessageScope } from '@/shared/i18n/MessageScope';
import { LocaleSync } from '@/shared/i18n/LocaleSync';
import { LocaleToaster } from '@/shared/components/ui/LocaleToaster';
import { ColdStartBanner } from '@/shared/providers/query-provider';
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export default async function PublicLayout({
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
    <MessageScope locale={locale} scope="shell">
      <LocaleSync />
      {children}
      <LocaleToaster />
      <ColdStartBanner />
    </MessageScope>
  );
}
export function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('home', '/', props);
}
