'use client';

import { MdBusiness } from 'react-icons/md';
import { AdminCompaniesTable } from '@/features/admin/components/companies/AdminCompaniesTable';
import { useTranslations } from 'next-intl';

export default function AdminCompaniesPage() {
  const t = useTranslations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <MdBusiness className="text-primary text-3xl" />
          {t('dashboard.companyDirectory')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('dashboard.companyDirectoryDescription')}
        </p>
      </div>

      <AdminCompaniesTable />
    </div>
  );
}
