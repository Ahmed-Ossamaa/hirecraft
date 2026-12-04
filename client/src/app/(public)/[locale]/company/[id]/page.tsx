import { getTranslations, setRequestLocale } from 'next-intl/server';
import { localizedMetadata } from '@/shared/i18n/metadata';
import type { Locale } from '@/shared/i18n/types';
import { Metadata } from 'next';
import { fetchServer } from '@/shared/lib/ssr-fetch';
import { Company, Job } from '@/shared/api/generated/model';
import Link from '@/shared/i18n/LocalizedLink';
import { CompanyProfilePreview } from '@/features/companies/components/CompanyProfilePreview';
import { FloatingBackButton } from '@/shared/components/ui/FloatingBackButton';

interface PageProps {
  params: Promise<{ id: string; locale: Locale }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { id, locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'companies.public' });
  const res = await fetchServer<{ data: Company }>(`/api/v1/companies/${id}`, {
    headers: { 'Accept-Language': locale },
  });
  const company = res?.data;
  return localizedMetadata(
    locale,
    '/company/' + id,
    t('metadataTitle', { name: company?.name || t('defaultName') }),
    company?.description?.slice(0, 160) || t('metadataDescription'),
  );
}

export default async function CompanyPublicProfilePage(props: PageProps) {
  const { id, locale } = await props.params;

  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'companies.public' });

  // Fetch company details and their public jobs
  const [companyRes, jobsRes] = await Promise.all([
    fetchServer<{ data: Company }>(`/api/v1/companies/${id}`, {
      headers: { 'Accept-Language': locale },
    }),
    fetchServer<{ data: { data: Job[]; total: number } }>(
      `/api/v1/jobs?companyId=${id}&limit=5`,
      { headers: { 'Accept-Language': locale } },
    ),
  ]);

  const company = companyRes?.data;
  const jobs = jobsRes?.data?.data || [];
  const totalJobs = jobsRes?.data?.total ?? jobs.length;

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-headline text-red-500">
            {t('notFound')}
          </h1>
          <p className="text-muted-foreground">{t('notFoundDescription')}</p>
          <Link
            href="/jobs"
            className="text-primary hover:underline font-medium block"
          >
            {t('returnJobs')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Floating Back Button */}
      <FloatingBackButton />

      <CompanyProfilePreview
        company={company}
        jobs={jobs}
        totalJobs={totalJobs}
        hideTopMargin={true}
      />
    </div>
  );
}
