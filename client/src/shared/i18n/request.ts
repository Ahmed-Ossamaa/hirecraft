import { getRequestConfig } from 'next-intl/server';
import { isLocale } from './routing';
import { loadMessages } from './messages';
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : 'en';
  return {
    locale,
    timeZone: 'Africa/Cairo',
    messages: await loadMessages(locale, 'server'),
  };
});
