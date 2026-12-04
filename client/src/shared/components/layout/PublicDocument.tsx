'use client';
import { usePathname } from 'next/navigation';
import { pathLocale } from '@/shared/i18n/routing';
import { AppProviders } from '@/shared/providers/app-providers';
export function PublicDocument({
  children,
  fontClass,
}: {
  children: React.ReactNode;
  fontClass: string;
}) {
  const locale = pathLocale(usePathname()) ?? 'en';
  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={fontClass}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background text-foreground antialiased font-body">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
