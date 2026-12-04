import '@/app/globals.css';
import { AppProviders } from '@/shared/providers/app-providers';
import { cairo } from './document-font';
import type { Locale } from '@/shared/i18n/types';
export function AppDocument({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={cairo.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground antialiased font-body">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
