import { setRequestLocale } from 'next-intl/server';
import { pageMetadata, type PublicMetadataProps } from '@/shared/i18n/metadata';
import type { Locale } from '@/shared/i18n/types';
import type { Metadata } from 'next';
import { PricingPageContent } from '@/features/billing/components/PricingPageContent';
import type { Plan } from '@/shared/api/generated/model';

export const revalidate = 3600;

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  let plans: Plan[] = [];

  try {
    const res = await fetch(`${apiUrl}/api/v1/plans`, {
      next: { revalidate: 3600 },
    });
    const json = await res.json();
    if (json?.data && Array.isArray(json.data)) {
      plans = json.data;
    }
  } catch (error) {
    console.error(
      '[Pricing Page] Failed to fetch plans',
      error instanceof Error ? error.name : 'Unknown error',
    );
  }

  return <PricingPageContent initialPlans={plans} locale={locale} />;
}
export function generateMetadata(props: PublicMetadataProps) {
  return pageMetadata('pricing', '/pricing', props);
}
