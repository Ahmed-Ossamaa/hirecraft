import { defineRouting } from 'next-intl/routing';
import type { Locale } from './types';
export const LOCALE_COOKIE = 'technically_locale';
export const locales: Locale[] = ['en', 'ar'];
export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix: 'always',
  localeDetection: false,
  localeCookie: false,
});
export const publicPaths = [
  '/',
  '/about',
  '/faq',
  '/terms',
  '/privacy',
  '/contact',
  '/pricing',
  '/jobs',
  '/companies',
];
const privatePrefixes = [
  '/auth',
  '/dashboard',
  '/worker',
  '/employer',
  '/candidate',
  '/admin',
  '/settings',
  '/profile',
  '/reset-password',
  '/verify-email',
  '/accept-invite',
  '/payment',
];
export const isLocale = (value: string): value is Locale =>
  value === 'en' || value === 'ar';
export function pathLocale(path: string): Locale | undefined {
  const segment = path.split('/')[1];
  return isLocale(segment) ? segment : undefined;
}
export function isPublicPath(path: string) {
  return publicPaths.includes(path) || /^\/company\/[^/]+\/?$/.test(path);
}
export function isPrivatePath(path: string) {
  return privatePrefixes.some(
    (prefix) => path === prefix || path.startsWith(prefix + '/'),
  );
}
