import 'server-only';
import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { LOCALE_COOKIE } from './routing';

export async function privateMetadata(page: string): Promise<Metadata> {
  const locale =
    (await cookies()).get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
  const t = await getTranslations({
    locale,
    namespace: 'dashboard.metadata.' + page,
  });
  return { title: t('title'), description: t('description') };
}
