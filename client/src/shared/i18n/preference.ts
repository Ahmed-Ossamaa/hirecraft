import { isLocale, LOCALE_COOKIE, pathLocale } from './routing';
import type { Locale } from './types';
export function cookieLocale(): Locale {
  if (typeof document === 'undefined') return 'en';
  const value = document.cookie
    .split('; ')
    .find((item) => item.startsWith(LOCALE_COOKIE + '='))
    ?.slice(LOCALE_COOKIE.length + 1);
  return value && isLocale(value) ? value : 'en';
}
export function persistLocale(locale: Locale) {
  const current = document.cookie
    .split('; ')
    .find((item) => item.startsWith(LOCALE_COOKIE + '='))
    ?.slice(LOCALE_COOKIE.length + 1);
  if (current !== locale)
    document.cookie =
      LOCALE_COOKIE +
      '=' +
      locale +
      '; Path=/; SameSite=Lax; Max-Age=31536000' +
      (location.protocol === 'https:' ? '; Secure' : '');
}
export function browserLocale(): Locale {
  return typeof window === 'undefined'
    ? 'en'
    : (pathLocale(window.location.pathname) ?? cookieLocale());
}
export function persistActivePublicLocale() {
  const locale = pathLocale(window.location.pathname);
  if (locale) persistLocale(locale);
}
