import { setRequestLocale } from 'next-intl/server';
import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';
import type { Locale } from '@/shared/i18n/types';
import { Metadata } from 'next';
import { HeroSection } from '@/features/landing/components/HeroSection';
import { JobFeedSection } from '@/features/landing/components/JobFeedSection';
import { DualCTASection } from '@/features/landing/components/DualCTASection';
import { Job } from '@/shared/api/generated/model/job';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  let initialJobs: Job[] = [];

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/jobs?limit=9`,
      {
        cache: 'no-store',
        headers: { 'Accept-Language': locale },
      },
    );
    const result = await res.json();
    if (result?.data?.data && Array.isArray(result.data.data)) {
      initialJobs = result.data.data;
    }
  } catch (error) {
    console.error(
      '[Home Page] Failed to fetch initial jobs',
      error instanceof Error ? error.name : 'Unknown error',
    );
  }

  return (
    <div className="flex flex-col w-full bg-background text-foreground selection:bg-primary selection:text-white">
      <HeroSection locale={locale} />
      <JobFeedSection initialJobs={initialJobs} locale={locale} />
      <DualCTASection locale={locale} />
    </div>
  );
}

export function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('home', '/', props);
}
