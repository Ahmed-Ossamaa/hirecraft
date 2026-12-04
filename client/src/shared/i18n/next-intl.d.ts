import type { Locale as SupportedLocale } from './types';
declare module 'next-intl' {
  interface AppConfig {
    Locale: SupportedLocale;
  }
}
