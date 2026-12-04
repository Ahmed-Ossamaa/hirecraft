'use client';

import { MdWorkspacePremium, MdArrowBack } from 'react-icons/md';
import { AdminSubscriptionsTable } from '@/features/admin/components/billing/AdminSubscriptionsTable';
import { useTranslations } from 'next-intl';

export default function AdminBillingPage() {
  const t = useTranslations();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <MdWorkspacePremium className="text-primary text-3xl" />
          {t('dashboard.subscriptionManagement')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t('dashboard.subscriptionManagementDescription')}
        </p>
      </div>

      <AdminSubscriptionsTable />
    </div>
  );
}
