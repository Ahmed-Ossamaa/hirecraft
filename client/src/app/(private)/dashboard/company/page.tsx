import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import { LOCALE_COOKIE } from '@/shared/i18n/routing';
import { privateMetadata } from '@/shared/i18n/private-metadata';
import { fetchServer } from '@/shared/lib/ssr-fetch';
import { Company } from '@/shared/api/generated/model';
import { CompanyDashboardClient } from './CompanyDashboardClient';

export function generateMetadata() {
  return privateMetadata('company');
}

export default async function CompanyPage() {
  const locale =
    (await cookies()).get(LOCALE_COOKIE)?.value === 'ar' ? 'ar' : 'en';
  const t = await getTranslations({ locale, namespace: 'companies.public' });
  const companyRes = await fetchServer<{ data: Company }>(
    '/api/v1/companies/me',
  );
  const company = companyRes?.data;

  if (!company) {
    return (
      <div className="flex-1 flex flex-col py-2 w-full max-w-4xl mx-auto space-y-6 mb-5">
        <div className="bg-card p-8 rounded-2xl border border-border shadow-sm text-center">
          <p className="text-red-500 mb-2">{t('loadFailed')}</p>
          <p className="text-sm text-muted-foreground">{t('retrySupport')}</p>
        </div>
      </div>
    );
  }

  return <CompanyDashboardClient company={company} />;
}
