import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { isLocale } from '@/shared/i18n/routing';

function safeReturnTo(value: string | string[] | undefined, locale: string): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/dashboard';
  }

  try {
    const target = new URL(value, 'https://application.invalid');
    if (target.origin !== 'https://application.invalid') return '/dashboard';
    if (target.pathname === `/${locale}/rate-limited`) return '/dashboard';
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return '/dashboard';
  }
}

export default async function RateLimitedPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) return null;
  const t = await getTranslations({ locale, namespace: 'common' });
  const retryHref = safeReturnTo(query.returnTo, locale);

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">{t('rateLimitTitle')}</h1>
      <p>{t('rateLimitExceeded')}</p>
      <Link className="underline underline-offset-4" href={retryHref}>
        {t('retry')}
      </Link>
    </main>
  );
}
