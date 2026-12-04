import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import type { Locale } from './types';
import { isLocale } from './routing';
import { notFound } from 'next/navigation';
export const siteOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://technically.com'
).replace(/\/$/, '');
export type PublicMetadataProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};
export function localizedMetadata(
  locale: Locale,
  path: string,
  title: string,
  description?: string,
): Metadata {
  const url = (language: string) =>
    siteOrigin + '/' + language + (path === '/' ? '' : path);
  return {
    metadataBase: new URL(siteOrigin),
    title,
    description,
    alternates: {
      canonical: url(locale),
      languages: { en: url('en'), ar: url('ar'), 'x-default': url('en') },
    },
    openGraph: {
      title,
      description,
      url: url(locale),
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      alternateLocale: [locale === 'ar' ? 'en_US' : 'ar_EG'],
      images: [{ url: '/og-placeholder.jpg' }],
    },
  };
}
export async function pageMetadata(
  page: string,
  path: string,
  props: PublicMetadataProps,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({
    locale,
    namespace: 'pages.' + page + '.metadata',
  });
  const title = t('title');
  const description = t('description');
  const query = new URLSearchParams();
  const search =
    page === 'jobs' || page === 'companies'
      ? await props.searchParams
      : undefined;
  for (const key of [
    'page',
    'limit',
    'search',
    'country',
    'city',
    'industry',
    'experienceLevel',
    'jobType',
    'companyId',
    'order',
    'yearsOfExperience',
  ]) {
    const value = search?.[key];
    if (
      typeof value === 'string' &&
      value &&
      !(key === 'page' && value === '1')
    )
      query.set(key, value);
  }
  return localizedMetadata(
    locale,
    path + (query.size ? '?' + query : ''),
    title,
    description,
  );
}
