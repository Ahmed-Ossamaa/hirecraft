import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { isLocale, LOCALE_COOKIE } from './routing';
import { loadMessages } from './messages';

export default getRequestConfig(async ({ locale }) => {
  let resolvedLocale = locale && isLocale(locale) ? locale : undefined;
  if (!resolvedLocale) {
    const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
    resolvedLocale = cookieLocale && isLocale(cookieLocale) ? cookieLocale : 'en';
  }
  return {
    locale: resolvedLocale,
    timeZone: 'Africa/Cairo',
    messages: await loadMessages(resolvedLocale, 'server'),
  };
});
