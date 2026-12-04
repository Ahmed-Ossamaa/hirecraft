import { isLocale } from '@/shared/i18n/routing';
import { notFound } from 'next/navigation';
import React from 'react';
import { Navbar } from '@/shared/components/layout/Navbar';
import { Footer } from '@/shared/components/layout/Footer';

export default async function MainLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="flex-1 flex flex-col pt-16 md:pt-20">{children}</div>
      <Footer locale={locale} />
    </div>
  );
}
