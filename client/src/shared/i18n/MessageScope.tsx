import { cookies } from 'next/headers';
import { IntlProvider } from './IntlProvider';
import { loadMessages, type MessageScope as Scope } from './messages';
import { LOCALE_COOKIE, isLocale } from './routing';
import type { Locale } from './types';
export async function MessageScope({
  children,
  locale,
  scope,
}: {
  children: React.ReactNode;
  locale?: Locale;
  scope: Scope;
}) {
  const preference = locale ?? (await cookies()).get(LOCALE_COOKIE)?.value;
  const resolved = preference && isLocale(preference) ? preference : 'en';
  return (
    <IntlProvider
      locale={resolved}
      messages={await loadMessages(resolved, scope)}
    >
      {children}
    </IntlProvider>
  );
}
