'use client';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { ConfirmProvider } from '../providers/confirm-provider';
import type { Locale } from './types';

export function IntlProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: AbstractIntlMessages;
  children: React.ReactNode;
}) {
  const errors = messages.errors;
  const fallback =
    errors && typeof errors === 'object' && typeof errors.generic === 'string'
      ? errors.generic
      : 'Translation unavailable';
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Africa/Cairo"
      onError={(error) => console.error(error)}
      getMessageFallback={() => fallback}
    >
      <ConfirmProvider>{children}</ConfirmProvider>
    </NextIntlClientProvider>
  );
}
